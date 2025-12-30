import { Message } from '../entities/Message.js';

export interface ILLMProvider {
    generateResponse(messages: Message[]): Promise<string>;
}
