export interface AIProvider {
  /** Generate an embedding vector for the given text */
  generateEmbedding(text: string): Promise<number[]>;
  
  /** Generate tags for the given content */
  generateTags(content: string, contentType: string): Promise<string[]>;
}

export interface EmbeddingResponse {
  embedding: number[];
  model: string;
  usage?: {
    prompt_tokens: number;
    total_tokens: number;
  };
}

export interface TaggingResponse {
  tags: string[];
  model: string;
}

export class AIProviderError extends Error {
  constructor(
    message: string,
    public provider: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'AIProviderError';
  }
}
