
import { FetchScraper } from './src/adapters/secondary/web-scraper/FetchScraper.js';

async function verify() {
    const scraper = new FetchScraper();
    const url = 'https://www.mdpi.com/2227-7390/13/14/2238';
    console.log(`Fetching metadata for ${url}...`);
    try {
        const metadata = await scraper.getUrlMetadata(url);
        console.log('Result:', JSON.stringify(metadata, null, 2));
    } catch (error) {
        console.error('Error:', error);
    }
}

verify();
