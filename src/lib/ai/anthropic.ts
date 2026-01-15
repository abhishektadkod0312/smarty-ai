import { AIProvider, AIProviderError } from './types';
import { OpenAIProvider } from './openai';

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1';

/**
 * Anthropic provider for chat/tagging.
 * Note: Anthropic doesn't have embedding models, so we use OpenAI for embeddings.
 * This requires an OpenAI API key to be configured as well.
 */
export class AnthropicProvider implements AIProvider {
  private openaiProvider?: OpenAIProvider;

  constructor(
    private apiKey: string,
    private model: string = 'claude-sonnet-4-20250514',
    private openaiApiKey?: string,
    private embeddingModel: string = 'text-embedding-3-small'
  ) {
    // Use OpenAI for embeddings if API key is provided
    if (openaiApiKey) {
      this.openaiProvider = new OpenAIProvider(openaiApiKey, '', embeddingModel);
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    if (!this.openaiProvider) {
      throw new AIProviderError(
        'Anthropic does not support embeddings. Please configure an OpenAI API key for embeddings.',
        'anthropic'
      );
    }
    return this.openaiProvider.generateEmbedding(text);
  }

  async generateTags(content: string, contentType: string): Promise<string[]> {
    const prompt = this.buildTaggingPrompt(content, contentType);

    const response = await fetch(`${ANTHROPIC_API_URL}/messages`, {
      method: 'POST',
      headers: {
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 100,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        system: 'You are a helpful assistant that generates relevant tags for content. Always respond with a JSON array of 3-5 lowercase tags. Only output the JSON array, nothing else.',
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new AIProviderError(
        error.error?.message || `Anthropic API error: ${response.status}`,
        'anthropic',
        response.status
      );
    }

    const data = await response.json();
    const textContent = data.content?.find((c: { type: string }) => c.type === 'text');
    const responseText = textContent?.text || '[]';

    return this.parseTags(responseText);
  }

  private buildTaggingPrompt(content: string, contentType: string): string {
    const truncated = content.length > 1000 ? content.slice(0, 1000) + '...' : content;
    return `Generate 3-5 relevant tags for this ${contentType} content:\n\n${truncated}`;
  }

  private parseTags(response: string): string[] {
    try {
      const match = response.match(/\[[\s\S]*\]/);
      if (match) {
        const tags = JSON.parse(match[0]);
        if (Array.isArray(tags)) {
          return tags
            .filter((t): t is string => typeof t === 'string')
            .map(t => t.toLowerCase().trim())
            .slice(0, 5);
        }
      }
    } catch {
      const cleaned = response.replace(/[\[\]"']/g, '');
      return cleaned
        .split(',')
        .map(t => t.toLowerCase().trim())
        .filter(t => t.length > 0)
        .slice(0, 5);
    }
    return [];
  }
}
