import pool from './db';

export type AIProvider = 'openai' | 'anthropic' | 'ollama';

export interface AISettings {
  provider: AIProvider;
  apiKey?: string;
  model: string;
  embeddingModel: string;
  baseUrl?: string; // For Ollama or custom endpoints
}

export interface SettingRow {
  key: string;
  value: Record<string, unknown>;
  updated_at: Date;
}

const DEFAULT_SETTINGS: AISettings = {
  provider: 'openai',
  model: 'gpt-4o-mini',
  embeddingModel: 'text-embedding-3-small',
};

const AI_SETTINGS_KEY = 'ai_provider';

export async function getAISettings(): Promise<AISettings> {
  const result = await pool.query<SettingRow>(
    'SELECT * FROM settings WHERE key = $1',
    [AI_SETTINGS_KEY]
  );

  if (result.rows.length === 0) {
    return DEFAULT_SETTINGS;
  }

  return result.rows[0].value as unknown as AISettings;
}

export async function updateAISettings(settings: Partial<AISettings>): Promise<AISettings> {
  const current = await getAISettings();
  const updated: AISettings = { ...current, ...settings };

  await pool.query(
    `INSERT INTO settings (key, value, updated_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = NOW()`,
    [AI_SETTINGS_KEY, JSON.stringify(updated)]
  );

  return updated;
}

// Mask API key for display (show only last 4 chars)
export function maskApiKey(key?: string): string {
  if (!key) return '';
  if (key.length <= 8) return '••••••••';
  return '••••••••' + key.slice(-4);
}
