const urlCache = new Map(); // url -> { text, ts }

export function clampMessages(messages) {
  // simple safety: keep last ~20 messages
  if (!Array.isArray(messages)) return [];
  const trimmed = messages.slice(-20);

  // optional: strip unknown fields
  return trimmed
    .filter(m => m && (m.role === "system" || m.role === "user" || m.role === "assistant"))
    .map(m => ({ role: m.role, content: String(m.content ?? "") }));
}
export function isHttpUrl(u) {
  try {
    const url = new URL(u);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function stripHtmlToText(html) {
  if (!html) return "";
  // Remove scripts/styles
  let s = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");
  // Remove tags
  s = s.replace(/<[^>]+>/g, " ");
  // Decode a few common entities (minimal)
  s = s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  // Collapse whitespace
  s = s.replace(/\s+/g, " ").trim();
  return s;
}


export async function fetchUrlText(url, { timeoutMs = 8000, maxChars = 20000 } = {}) {
  if (!isHttpUrl(url)) return "";

  const cached = urlCache.get(url);
  if (cached && Date.now() - cached.ts < 10 * 60 * 1000) {
    return cached.text;
  }

  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const r = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Express GPT Proxy)"
      }
    });
    const contentType = (r.headers.get("content-type") || "").toLowerCase();
    if (!r.ok) return "";

    // If it's not text-ish, skip
    if (!contentType.includes("text") && !contentType.includes("html") && !contentType.includes("json")) {
      return "";
    }

    const raw = await r.text();
    const text = stripHtmlToText(raw).slice(0, maxChars);
    urlCache.set(url, { text, ts: Date.now() });
    return text;
  } catch {
    return "";
  } finally {
    clearTimeout(t);
  }
}

export function extractUrlFromKnowledge(obj) {
  if (!obj || typeof obj !== "object") return null;
  const keys = ["url", "URL", "link", "Link", "href", "Href"];
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return null;
}
