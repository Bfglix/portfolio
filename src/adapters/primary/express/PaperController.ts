import { Request, Response } from 'express';
import { IPaperRepository } from '../../../core/ports/IPaperRepository.js';

import { IWebScraper } from '../../../core/ports/IWebScraper.js';

import fs from 'fs';
import path from 'path';

export class PaperController {
    private metadataCache: Record<string, { title: string; description: string; image?: string }> = {};

    constructor(
        private paperRepo: IPaperRepository,
        private scraper: IWebScraper
    ) {
        this.loadMetadataCache();
    }

    private loadMetadataCache() {
        try {
            const cachePath = path.resolve(process.cwd(), 'metadata.json');
            if (fs.existsSync(cachePath)) {
                this.metadataCache = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
            }
        } catch (error) {
            console.error('Failed to load metadata.json:', error);
        }
    }

    getMetadata = async (req: Request, res: Response): Promise<void> => {
        try {
            const { url } = req.body;
            if (!url) {
                res.status(400).json({ error: 'url_required' });
                return;
            }

            // Check local cache first
            if (this.metadataCache[url]) {
                res.json(this.metadataCache[url]);
                return;
            }

            const metadata = await this.scraper.getUrlMetadata(url);
            res.json(metadata);
        } catch (error) {
            console.error('Failed to get metadata:', error);
            res.status(500).json({ error: 'internal_server_error' });
        }
    };

    getPapers = async (_req: Request, res: Response): Promise<void> => {
        try {
            const papers = await this.paperRepo.getPapers();
            res.json(papers);
        } catch (error) {
            console.error('Failed to get papers:', error);
            res.status(500).json({ error: 'internal_server_error' });
        }
    };
}
