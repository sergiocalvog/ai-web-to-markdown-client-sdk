import { AIWebToMarkdownClient } from '../src/index.js';

// Initialize the client.
// Replace with your actual RapidAPI Key.
const client = new AIWebToMarkdownClient({
  provider: 'rapidapi',
  apiToken: 'YOUR_RAPIDAPI_API_KEY',
  // Optional: Custom endpoint URL if you want to override the default host.
  // endpointUrl: 'https://your-custom-rapidapi-host.p.rapidapi.com',
  // Optional: Provide your personal Gemini API Key if you want to override the backend's default.
  // geminiApiKey: 'YOUR_GEMINI_API_KEY'
});

const targetUrl = 'https://news.ycombinator.com/';

console.log(`Extracting content from ${targetUrl}...`);

try {
  const result = await client.extract(targetUrl);
  
  console.log('\n--- Extraction Result ---');
  console.log(`Status: ${result.estado}`);
  console.log(`URL Processed: ${result.url_procesada}`);
  console.log(`Tokens Consumed: ${result.tokens_utilizados}`);
  console.log('\n--- Cleaned Markdown ---');
  console.log(result.markdown_limpio);
} catch (error) {
  console.error('Extraction Failed:', error.message);
}
