import { GoogleGenerativeAI } from '@google/generative-ai';
import { ILLMProvider } from '../../../core/ports/ILLMProvider.js';
import { Message } from '../../../core/entities/Message.js';

export class GeminiProvider implements ILLMProvider {
    private client: GoogleGenerativeAI;
    private modelName: string;

    constructor(apiKey: string, modelName: string = 'gemini-1.5-flash') {
        this.client = new GoogleGenerativeAI(apiKey);
        this.modelName = modelName;
    }

    async generateResponse(messages: Message[]): Promise<string> {
        try {
            const systemMessages = messages.filter(m => m.role === 'system');

            // Configure model with system instruction if present
            const modelConfig: any = { model: this.modelName };
            if (systemMessages.length > 0) {
                modelConfig.systemInstruction = systemMessages.map(m => m.content).join('\n\n');
            }

            const model = this.client.getGenerativeModel(modelConfig);

            // Convert OpenAI-style messages to Gemini history
            // Filter out system message as it's handled above
            const conversation = messages.filter(m => m.role !== 'system');

            if (conversation.length === 0) return '';

            const lastMessage = conversation[conversation.length - 1];
            const history = conversation.slice(0, -1).map(m => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }]
            }));

            const chat = model.startChat({
                history: history
            });

            const result = await chat.sendMessage(lastMessage.content);
            return result.response.text();

        } catch (error: any) {
            console.error('Gemini API Error Details:', JSON.stringify(error, null, 2));
            if (error.message) console.error('Error Message:', error.message);
            throw new Error('Failed to generate response from Gemini');
        }
    }
}
