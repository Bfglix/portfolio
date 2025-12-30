import fs from 'fs/promises';
import path from 'path';
import { IPaperRepository } from '../../../core/ports/IPaperRepository.js';
import { KnowledgeItem } from '../../../core/entities/KnowledgeItem.js';

export class LatexPaperRepository implements IPaperRepository {
    constructor(private filePath: string) { }

    async getPapers(): Promise<KnowledgeItem[]> {
        try {
            const content = await fs.readFile(this.filePath, 'utf-8');
            return this.parseLatex(content);
        } catch (error) {
            console.error('Failed to read papers file:', error);
            return [];
        }
    }

    private parseLatex(content: string): KnowledgeItem[] {
        const items: KnowledgeItem[] = [];
        const itemRegex = /\\item\s+(.*?)(?=(?:\\item|$))/gs;

        let match;
        while ((match = itemRegex.exec(content)) !== null) {
            const rawText = match[1].trim();

            // Extract Title: usually inside quotes "Title," or "Title"
            const titleMatch = rawText.match(/["“](.*?)["”]/);
            const title = titleMatch ? titleMatch[1].replace(/,+$/, '') : 'Unknown Title';

            // Extract URL: look for \url{...} or just http...
            const urlMatch = rawText.match(/\\url\{(.*?)\}/) || rawText.match(/(https?:\/\/[^\s]+)/);
            const url = urlMatch ? urlMatch[1] : undefined;

            // Clean up text for display (remove latex commands)
            const cleanText = rawText
                .replace(/\\textit\{(.*?)\}/g, '$1')
                .replace(/\\textbf\{(.*?)\}/g, '$1')
                .replace(/\\url\{.*?\}/g, '')
                .replace(/\s+/g, ' ')
                .trim();

            items.push({
                Title: title,
                // Generate an SVG placeholder or use a default one
                Image: this.generatePlaceholder(title),
                data: cleanText,
                url: url
            });
        }
        return items;
    }

    private generatePlaceholder(title: string): string {
        // Simple colored rect with initials
        const initials = title.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
        const color = '#' + Math.floor(Math.random() * 16777215).toString(16);
        return `data:image/svg+xml;base64,${Buffer.from(
            `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="${color}"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-size="60" fill="white">${initials}</text></svg>`
        ).toString('base64')}`;
    }
}
