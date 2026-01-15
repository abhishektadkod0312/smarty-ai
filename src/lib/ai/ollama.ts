import { AIProvider, AIProviderError } from './types';

const DEFAULT_OLLAMA_URL = 'http://localhost:11434';

export class OllamaProvider implements AIProvider {
  private baseUrl: string;

  constructor(
    private model: string = 'llama3.2',
    private embeddingModel: string = 'nomic-embed-text',
    baseUrl?: string
  ) {
    this.baseUrl = baseUrl || DEFAULT_OLLAMA_URL;
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const response = await fetch(`${this.baseUrl}/api/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.embeddingModel,
        prompt: text,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new AIProviderError(
        error || `Ollama API error: ${response.status}`,
        'ollama',
        response.status
      );
    }

    const data = await response.json();
    return data.embedding;
  }

  async generateTags(content: string, contentType: string): Promise<string[]> {
    const prompt = this.buildTaggingPrompt(content, contentType);

    const response = await fetch(`${this.baseUrl}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: this.model,
        prompt,
        system: 'You are a helpful assistant that generates relevant tags for content. Always respond with a JSON array of 3-5 lowercase tags. Only output the JSON array, nothing else.',
        stream: false,
        options: {
          temperature: 0.3,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new AIProviderError(
        error || `Ollama API error: ${response.status}`,
        'ollama',
        response.status
      );
    }

    const data = await response.json();
    return this.parseTags(data.response || '[]');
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
