import express from 'express';
import path from 'path';
import cors from 'cors';
import { ChatController } from './ChatController.js';
import { PaperController } from './PaperController.js';

export class Server {
    private app: express.Application;

    constructor(
        private chatController: ChatController,
        private paperController: PaperController
    ) {
        this.app = express();
        this.configureMiddleware();
        this.configureRoutes();
    }

    private configureMiddleware(): void {
        this.app.use(express.json({ limit: '1mb' }));
        this.app.use(cors());
        // Serve static files from project root 'static'
        // Serve static files from project root 'static'
        this.app.use('/static', express.static(path.resolve(process.cwd(), 'static')));
        // Also serve at root for convenience if needed, or just stick to /static
        this.app.use(express.static(path.resolve(process.cwd(), 'static')));
    }

    private configureRoutes(): void {
        this.app.get('/api/papers', this.paperController.getPapers);
        this.app.post('/api/metadata', this.paperController.getMetadata);
        this.app.post('/api/chat', this.chatController.handleChat);

        this.app.get('/', (_req, res) => {
            res.sendFile(
                path.join(process.cwd(), 'static', 'templates', 'index.html')
            );
        });
    }

    public start(port: number): void {
        this.app.listen(port, () => {
            console.log(`Server running at http://localhost:${port}`);
        });
    }
}
