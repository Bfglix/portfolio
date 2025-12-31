import ipaddr from 'ipaddr.js';
import { IWebScraper } from '../../../core/ports/IWebScraper.js';

export class FetchScraper implements IWebScraper {
    private cache = new Map<string, { text: string; ts: number }>();
    private CACHE_TTL = 10 * 60 * 1000; // 10 minutes

    async fetchUrlText(url: string): Promise<string> {
        if (!this.isHttpUrl(url)) return '';


        // Cache check
        const cached = this.cache.get(url);
        if (cached && Date.now() - cached.ts < this.CACHE_TTL) {
            return cached.text;
        }

        try {
            // Validate IP (SSRF Protection)
            await this.validateUrl(url);

            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 8000);

            const response = await fetch(url, {
                signal: controller.signal,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Portfolio Bot)'
                }
            });
            clearTimeout(timeout);

            if (!response.ok) return '';

            const contentType = response.headers.get('content-type') || '';
            if (!contentType.includes('text') && !contentType.includes('html') && !contentType.includes('json')) {
                return '';
            }

            const rawText = await response.text();
            const cleanText = this.stripHtml(rawText);
            const truncated = cleanText.slice(0, 20000);

            this.cache.set(url, { text: truncated, ts: Date.now() });
            return truncated;

        } catch (error) {
            console.error('Scrape error:', error);
            return '';
        }
    }

    async getUrlMetadata(url: string): Promise<{ title: string; description: string; image: string; }> {
        // Basic implementation using regex
        if (!this.isHttpUrl(url)) return { title: '', description: '', image: '' };

        try {
            await this.validateUrl(url);
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 8000);

            const response = await fetch(url, {
                signal: controller.signal,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                    'Accept-Language': 'en-US,en;q=0.5',
                    'Upgrade-Insecure-Requests': '1',
                    'Connection': 'keep-alive'
                }
            });
            clearTimeout(timeout);

            if (!response.ok) return { title: '', description: '', image: '' };

            const text = await response.text();

            // Regex for title (improved to handle newlines/spaces)
            const titleMatch = text.match(/<title>([\s\S]*?)<\/title>/i);
            let title = titleMatch ? titleMatch[1].trim() : '';
            // Decode HTML entities in title if needed (basic)
            title = title.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'");

            // Regex for meta description
            // Tries multiple formats: name="description", property="og:description"
            // Regex for meta description and abstract
            // Priority: citation_abstract > og:description > description > dc.description
            let description = '';

            const citationAbstract = text.match(/<meta[^>]*name=["']citation_abstract["'][^>]*content=["']([^"']*)["']/i);
            if (citationAbstract) {
                description = citationAbstract[1].trim();
            }

            if (!description) {
                const ogDesc = text.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']*)["']/i);
                if (ogDesc) description = ogDesc[1].trim();
            }

            if (!description) {
                const metaDesc = text.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);
                if (metaDesc) description = metaDesc[1].trim();
            }

            if (!description) {
                const dcDesc = text.match(/<meta[^>]*name=["']dc.description["'][^>]*content=["']([^"']*)["']/i);
                if (dcDesc) description = dcDesc[1].trim();
            }

            if (!description) {
                const dcDesc = text.match(/<meta[^>]*name=["']dc.description["'][^>]*content=["']([^"']*)["']/i);
                if (dcDesc) description = dcDesc[1].trim();
            }

            // Regex for image (og:image)
            let image = '';
            const ogImage = text.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']*)["']/i);
            if (ogImage) {
                image = ogImage[1].trim();
                // Handle relative URLs if necessary (basic check)
                if (image && !image.startsWith('http')) {
                    try {
                        const urlObj = new URL(url);
                        image = new URL(image, urlObj.origin).toString();
                    } catch { }
                }
            }

            return { title, description, image };

        } catch (error) {
            console.error('Metadata scrape error:', error);
            return { title: 'Error loading metadata', description: '', image: '' };
        }
    }

    private isHttpUrl(u: string): boolean {
        try {
            const url = new URL(u);
            return url.protocol === 'http:' || url.protocol === 'https:';
        } catch {
            return false;
        }
    }

    private async validateUrl(u: string): Promise<void> {
        const url = new URL(u);
        // In a real env, you'd dns.lookup the hostname to get IP.
        // For now, if hostname is an IP, check it.
        if (ipaddr.isValid(url.hostname)) {
            const addr = ipaddr.parse(url.hostname);
            const range = addr.range();
            if (range === 'private' || range === 'loopback' || range === 'linkLocal' || range === 'unspecified') {
                throw new Error('SSRF: Private IP access denied');
            }
        }
        // Note: To fully prevent DNS rebinding, you must resolve DNS first and assume that IP.
        // This is a basic check.
    }

    private stripHtml(html: string): string {
        if (!html) return '';
        let s = html
            .replace(/<script[\s\S]*?<\/script>/gi, " ")
            .replace(/<style[\s\S]*?<\/style>/gi, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/&nbsp;/g, " ")
            .replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'");
        return s.replace(/\s+/g, " ").trim();
    }
}


