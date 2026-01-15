import { AIProvider, AIProviderError } from './types';
import { OpenAIProvider } from './openai';
import { AnthropicProvider } from './anthropic';
import { OllamaProvider } from './ollama';
import { getAISettings, AISettings } from '../settings';

export type { AIProvider } from './types';
export { AIProviderError } from './types';

let cachedProvider: AIProvider | null = null;
let cachedSettingsHash: string | null = null;

function hashSettings(settings: AISettings): string {
  return JSON.stringify({
    provider: settings.provider,
    apiKey: settings.apiKey?.slice(-8), // Just use last 8 chars for comparison
    model: settings.model,
    embeddingModel: settings.embeddingModel,
    baseUrl: settings.baseUrl,
  });
}

/**
 * Get the configured AI provider based on user settings.
 * Caches the provider instance until settings change.
 */
export async function getAIProvider(): Promise<AIProvider> {
  const settings = await getAISettings();
  const currentHash = hashSettings(settings);

  // Return cached provider if settings haven't changed
  if (cachedProvider && cachedSettingsHash === currentHash) {
    return cachedProvider;
  }

  cachedProvider = createProvider(settings);
  cachedSettingsHash = currentHash;

  return cachedProvider;
}

/**
 * Create a provider instance from settings
 */
function createProvider(settings: AISettings): AIProvider {
  switch (settings.provider) {
    case 'openai':
      if (!settings.apiKey) {
        throw new AIProviderError(
          'OpenAI API key is required. Please configure it in Settings.',
          'openai'
        );
      }
      return new OpenAIProvider(
        settings.apiKey,
        settings.model,
        settings.embeddingModel
      );

    case 'anthropic':
      if (!settings.apiKey) {
        throw new AIProviderError(
          'Anthropic API key is required. Please configure it in Settings.',
          'anthropic'
        );
      }
      // For Anthropic, we need OpenAI for embeddings
      // In a real app, you might want to store both keys
      return new AnthropicProvider(
        settings.apiKey,
        settings.model,
        undefined, // OpenAI key for embeddings - would need separate setting
        settings.embeddingModel
      );

    case 'ollama':
      return new OllamaProvider(
        settings.model,
        settings.embeddingModel,
        settings.baseUrl
      );

    default:
      throw new AIProviderError(
        `Unknown provider: ${settings.provider}`,
        settings.provider
      );
  }
}

/**
 * Clear the cached provider (useful when settings are updated)
 */
export function clearProviderCache(): void {
  cachedProvider = null;
  cachedSettingsHash = null;
}

/**
 * Convenience function to generate embedding using configured provider
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const provider = await getAIProvider();
  return provider.generateEmbedding(text);
}

/**
 * Convenience function to generate tags using configured provider
 */
export async function generateTags(content: string, contentType: string): Promise<string[]> {
  const provider = await getAIProvider();
  return provider.generateTags(content, contentType);
}
