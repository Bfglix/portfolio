
async function debugFetch() {
    const url = 'https://www.mdpi.com/2227-7390/13/14/2238';
    console.log(`Debug fetching ${url}...`);
    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Upgrade-Insecure-Requests': '1',
                'Connection': 'keep-alive'
            }
        });
        console.log('Status:', response.status);
        console.log('StatusText:', response.statusText);
        const text = await response.text();
        console.log('Body length:', text.length);
        console.log('Body preview:', text.substring(0, 500));

        // Quick regex check
        const metaDesc = text.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i);
        console.log('Description match:', metaDesc ? metaDesc[1] : 'None');

    } catch (error) {
        console.error('Fetch error:', error);
    }
}

debugFetch();
