/**
 * AI Web-to-Markdown Extract API Client SDK
 * Official open-source client library to scrape webpages and extract clean Markdown + JSON for LLMs/RAG.
 */
export class AIWebToMarkdownClient {
  /**
   * Initializes the client.
   * @param {Object} config - Configuration options.
   * @param {string} config.apiToken - Your RapidAPI Key (or Proxy Secret if calling worker directly).
   * @param {string} [config.provider='rapidapi'] - The provider to use ('rapidapi' or 'direct').
   * @param {string} [config.endpointUrl] - Custom endpoint URL.
   * @param {string} [config.geminiApiKey] - Optional personal Gemini API key to override backend default.
   */
  constructor(config = {}) {
    this.apiToken = config.apiToken;
    this.provider = config.provider || 'rapidapi';
    this.geminiApiKey = config.geminiApiKey;
    
    // Default RapidAPI endpoint host (can be overridden by user)
    this.endpointUrl = config.endpointUrl || 'https://ai-web-to-markdown-extract-api.p.rapidapi.com';
    
    if (!this.apiToken) {
      console.warn('AIWebToMarkdownClient: apiToken is missing. API calls will fail without authorization.');
    }
  }

  /**
   * Scrapes a URL, cleans the HTML clutter, and extracts structured Markdown.
   * @param {string} targetUrl - The website URL to parse.
   * @param {Object} [options={}] - Additional runtime parameters.
   * @param {string} [options.geminiApiKey] - Override Gemini API key for this request.
   * @returns {Promise<Object>} The API JSON response containing status, processed URL, tokens, and markdown.
   */
  async extract(targetUrl, options = {}) {
    if (!targetUrl) {
      throw new Error("The mandatory parameter 'targetUrl' is required.");
    }

    const requestBody = {
      url: targetUrl,
      geminiApiKey: options.geminiApiKey || this.geminiApiKey
    };

    const headers = {
      'Content-Type': 'application/json'
    };

    if (this.provider === 'rapidapi') {
      headers['x-rapidapi-key'] = this.apiToken;
      // Extract hostname to set x-rapidapi-host header automatically
      try {
        const urlObj = new URL(this.endpointUrl);
        headers['x-rapidapi-host'] = urlObj.hostname;
      } catch (err) {
        throw new Error(`Invalid endpointUrl: ${this.endpointUrl}. Ensure it includes protocol (http/https).`);
      }
    } else if (this.provider === 'direct') {
      // Direct worker calls bypass RapidAPI gateway by providing the X-RapidAPI-Proxy-Secret
      headers['X-RapidAPI-Proxy-Secret'] = this.apiToken;
    }

    const urlEndpoint = `${this.endpointUrl.replace(/\/$/, '')}/extract`;

    try {
      const response = await fetch(urlEndpoint, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(requestBody)
      });

      const resText = await response.text();
      let resJson;
      try {
        resJson = JSON.parse(resText);
      } catch (_) {
        throw new Error(`HTTP Error ${response.status}: Failed to parse JSON response. Raw: ${resText}`);
      }

      if (!response.ok) {
        throw new Error(resJson.message || `HTTP Error ${response.status}: Extraction failed.`);
      }

      return resJson;
    } catch (error) {
      throw new Error(`AIWebToMarkdownClient Error: ${error.message}`);
    }
  }
}
