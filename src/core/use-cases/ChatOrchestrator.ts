import { Message } from '../entities/Message.js';
import { KnowledgeItem, KnowledgeBlock } from '../entities/KnowledgeItem.js';
import { ILLMProvider } from '../ports/ILLMProvider.js';
import { IWebScraper } from '../ports/IWebScraper.js';

export class ChatOrchestrator {
    constructor(
        private llmProvider: ILLMProvider,
        private webScraper: IWebScraper
    ) { }

    async handle(
        rawMessages: unknown[],
        knowledgeItem?: KnowledgeItem
    ): Promise<string> {
        const messages = this.sanitizeMessages(rawMessages);

        if (knowledgeItem) {
            await this.enrichWithKnowledge(messages, knowledgeItem);
        }

        return this.llmProvider.generateResponse(messages);
    }

    private sanitizeMessages(messages: unknown[]): Message[] {
        if (!Array.isArray(messages)) return [];

        // Safety: keep last 20 messages to prevent context overflow
        // and filter for valid roles
        return messages
            .slice(-20)
            .filter((m: any) =>
                m && (m.role === 'system' || m.role === 'user' || m.role === 'assistant')
            )
            .map((m: any) => ({
                role: m.role,
                content: String(m.content ?? '')
            }));
    }

    private async enrichWithKnowledge(
        messages: Message[],
        item: KnowledgeItem
    ): Promise<void> {
        const url = this.extractUrl(item);
        let extractedText = '';

        if (url) {
            extractedText = await this.webScraper.fetchUrlText(url);
        }

        const knowledgeBlock: KnowledgeBlock = {
            selected_item_json: item,
            ...(url ? { source_url: url } : {}),
            ...(extractedText ? { source_url_extracted_text: extractedText } : {}),
        };

        const systemMessage: Message = {
            role: 'system',
            content:
                "Use the following SELECTED CONTEXT as authoritative background when responding. " +
                "If a source_url_extracted_text is provided, treat it as the content of that page (may be truncated).\n\n" +
                JSON.stringify(knowledgeBlock, null, 2)
        };

        // Inject system message
        if (messages.length > 0 && messages[0].role === 'system') {
            // Insert after existing system message
            messages.splice(1, 0, systemMessage);
        } else {
            // Prepend if no system message exists
            messages.unshift(systemMessage);
        }
    }

    private extractUrl(obj: KnowledgeItem): string | null {
        if (!obj || typeof obj !== 'object') return null;
        const keys = ["url", "URL", "link", "Link", "href", "Href"];
        for (const k of keys) {
            const v = obj[k];
            if (typeof v === 'string' && v.trim()) return v.trim();
        }
        return null;
    }
}
