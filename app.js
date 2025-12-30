import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";
import dotenv from "dotenv";
import {clampMessages, extractUrlFromKnowledge, fetchUrlText} from "./utils/utils.js"
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

if (!OPENAI_API_KEY) {
  console.error("Missing OPENAI_API_KEY env var.");
  process.exit(1);
}

const client = new OpenAI({ apiKey: OPENAI_API_KEY });

const app = express();
app.use(express.json({ limit: "1mb" }));

// Serve your static files (put index_updated.html as index.html, plus /models, etc.)
app.use(express.static(__dirname));
app.use(express.static(path.resolve("static")));

app.get("/", (req, res) => {
  res.sendFile(
    path.join(process.cwd(), "static", "templates", "index.html")
  );
});
app.post("/api/chat", async (req, res) => {
  try {
    const messages = clampMessages(req.body?.messages);
    const knowledgeItem = req.body?.knowledgeItem;
    // If the browser selected an item from the dropdown/gallery, inject it as context.
    // We add it as a SYSTEM message so it becomes part of the assistant's knowledge.
    if (knowledgeItem && typeof knowledgeItem === "object") {
      const url = extractUrlFromKnowledge(knowledgeItem);
      const urlText = url ? await fetchUrlText(url) : "";

      const knowledgeBlock = {
        selected_item_json: knowledgeItem,
        ...(url ? { source_url: url } : {}),
        ...(urlText ? { source_url_extracted_text: urlText } : {}),
      };

      const sys = {
        role: "system",
        content:
          "Use the following SELECTED CONTEXT as authoritative background when responding. " +
          "If a source_url_extracted_text is provided, treat it as the content of that page (may be truncated).\n\n" +
          JSON.stringify(knowledgeBlock, null, 2),
      };

      // Put it near the front, after any existing initial system prompt.
      if (messages.length && messages[0].role === "system") {
        messages.splice(1, 0, sys);
      } else {
        messages.unshift(sys);
      }
    }

    // Responses API: recommended for new projects
    const response = await client.responses.create({
      model: MODEL,
      input: messages,
      // You can tune reasoning/cost:
      // reasoning: { effort: "low" },
    });

    res.json({ reply: response.output_text || "" });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "openai_error",
      message: err?.message || String(err),
    });
  }
});

export default app