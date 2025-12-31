export interface IWebScraper {
    fetchUrlText(url: string): Promise<string>;
    getUrlMetadata(url: string): Promise<{ title: string; description: string; image: string; }>;
}
