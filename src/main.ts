import dotenv from 'dotenv';
import { GeminiProvider } from './adapters/secondary/google/GeminiProvider.js';
import { FetchScraper } from './adapters/secondary/web-scraper/FetchScraper.js';
import { ChatOrchestrator } from './core/use-cases/ChatOrchestrator.js';
import { ChatController } from './adapters/primary/express/ChatController.js';
import { Server } from './adapters/primary/express/server.js';
import { LatexPaperRepository } from './adapters/secondary/file-system/LatexPaperRepository.js';
import { PaperController } from './adapters/primary/express/PaperController.js';
import path from 'path';

dotenv.config();

function bootstrap() {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
        console.error('Missing GOOGLE_API_KEY environment variable.');
        process.exit(1);
    }

    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

    // 1. Adapters (Secondary)
    const llmProvider = new GeminiProvider(apiKey, model);
    const webScraper = new FetchScraper();

    // 2. Core (Use Cases)
    const orchestrator = new ChatOrchestrator(llmProvider, webScraper);

    // 3. Adapters (Primary)
    const chatController = new ChatController(orchestrator);

    // Paper Handling
    const paperRepo = new LatexPaperRepository(path.join(process.cwd(), 'papers.tex'));
    const paperController = new PaperController(paperRepo, webScraper);

    const server = new Server(chatController, paperController);

    // 4. Start
    const port = Number(process.env.PORT) || 3000;
    server.start(port);
}

bootstrap();
