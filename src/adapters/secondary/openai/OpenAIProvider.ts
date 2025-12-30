import OpenAI from 'openai';
import { ILLMProvider } from '../../../core/ports/ILLMProvider.js';
import { Message } from '../../../core/entities/Message.js';

export class OpenAIProvider implements ILLMProvider {
    private client: OpenAI;
    private model: string;

    constructor(apiKey: string, model: string = 'gpt-4o-mini') {
        this.client = new OpenAI({ apiKey });
        this.model = model;
    }

    async generateResponse(messages: Message[]): Promise<string> {
        try {
            const response = await this.client.chat.completions.create({
                model: this.model,

                messages: messages,
            });

            return response.choices[0]?.message?.content || '';
        } catch (error) {
            console.error('OpenAI API Error:', error);
            throw new Error('Failed to generate response from OpenAI');
        }
    }
}
