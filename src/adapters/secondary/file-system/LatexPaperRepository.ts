import fs from 'fs/promises';
import path from 'path';
import { IPaperRepository } from '../../../core/ports/IPaperRepository.js';
import { KnowledgeItem } from '../../../core/entities/KnowledgeItem.js';

export class LatexPaperRepository implements IPaperRepository {
    constructor(private filePath: string) { }

    async getPapers(): Promise<KnowledgeItem[]> {
        try {
            const [latexContent, metadataContent] = await Promise.all([
                fs.readFile(this.filePath, 'utf-8'),
                fs.readFile(path.join(path.dirname(this.filePath), 'metadata.json'), 'utf-8').catch(() => '{}')
            ]);

            const metadata = JSON.parse(metadataContent);
            return this.parseLatex(latexContent, metadata);
        } catch (error) {
            console.error('Failed to read papers file:', error);
            return [];
        }
    }

    private parseLatex(content: string, metadata: Record<string, any>): KnowledgeItem[] {
        const items: KnowledgeItem[] = [];
        const itemRegex = /\\item\s+(.*?)(?=(?:\\item|$))/gs;

        let match;
        while ((match = itemRegex.exec(content)) !== null) {
            const rawText = match[1].trim();

            const titleMatch = rawText.match(/["“](.*?)["”]/);
            const title = titleMatch ? titleMatch[1].replace(/,+$/, '') : 'Unknown Title';

            const urlMatch = rawText.match(/\\url\{(.*?)\}/) || rawText.match(/(https?:\/\/[^\s]+)/);
            const url = urlMatch ? urlMatch[1] : undefined;

            const cleanText = rawText
                .replace(/\\textit\{(.*?)\}/g, '$1')
                .replace(/\\textbf\{(.*?)\}/g, '$1')
                .replace(/\\url\{.*?\}/g, '')
                .replace(/\s+/g, ' ')
                .trim();

            let description = '';
            let image = this.generatePlaceholder(title);

            if (url && metadata[url]) {
                const meta = metadata[url];
                if (meta.description) description = meta.description;
                if (meta.image) image = meta.image;
            }

            items.push({
                Title: title,
                Image: image,
                data: cleanText,
                description: description || undefined,
                url: url
            });
        }
        return items;
    }

    private generatePlaceholder(title: string): string {
        const initials = title.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
        const color = '#' + Math.floor(Math.random() * 16777215).toString(16);
        return `data:image/svg+xml;base64,${Buffer.from(
            `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="${color}"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-size="60" fill="white">${initials}</text></svg>`
        ).toString('base64')}`;
    }
}
