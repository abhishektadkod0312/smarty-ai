import { AIProvider, AIProviderError } from './types';

const OPENAI_API_URL = 'https://api.openai.com/v1';

export class OpenAIProvider implements AIProvider {
  constructor(
    private apiKey: string,
    private model: string = 'gpt-4o-mini',
    private embeddingModel: string = 'text-embedding-3-small'
  ) {}

  async generateEmbedding(text: string): Promise<number[]> {
    const response = await fetch(`${OPENAI_API_URL}/embeddings`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: text,
        model: this.embeddingModel,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new AIProviderError(
        error.error?.message || `OpenAI API error: ${response.status}`,
        'openai',
        response.status
      );
    }

    const data = await response.json();
    return data.data[0].embedding;
  }

  async generateTags(content: string, contentType: string): Promise<string[]> {
    const prompt = this.buildTaggingPrompt(content, contentType);

    const response = await fetch(`${OPENAI_API_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that generates relevant tags for content. Always respond with a JSON array of 3-5 lowercase tags. Only output the JSON array, nothing else.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 100,
      }),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new AIProviderError(
        error.error?.message || `OpenAI API error: ${response.status}`,
        'openai',
        response.status
      );
    }

    const data = await response.json();
    const content_response = data.choices[0]?.message?.content || '[]';
    
    return this.parseTags(content_response);
  }

  private buildTaggingPrompt(content: string, contentType: string): string {
    const truncated = content.length > 1000 ? content.slice(0, 1000) + '...' : content;
    return `Generate 3-5 relevant tags for this ${contentType} content:\n\n${truncated}`;
  }

  private parseTags(response: string): string[] {
    try {
      // Try to extract JSON array from response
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
      // If parsing fails, try to extract comma-separated tags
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
