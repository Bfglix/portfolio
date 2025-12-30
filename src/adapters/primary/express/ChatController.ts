import { Request, Response } from 'express';
import { ChatOrchestrator } from '../../../core/use-cases/ChatOrchestrator.js';

export class ChatController {
    constructor(private orchestrator: ChatOrchestrator) { }

    handleChat = async (req: Request, res: Response): Promise<void> => {
        try {
            const { messages, knowledgeItem } = req.body;

            const response = await this.orchestrator.handle(messages, knowledgeItem);

            res.json({ reply: response });
        } catch (error) {
            console.error('Chat processing error:', error);
            res.status(500).json({
                error: 'internal_server_error',
                message: error instanceof Error ? error.message : String(error)
            });
        }
    };
}
