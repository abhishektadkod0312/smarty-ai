'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save, Check, Loader2 } from 'lucide-react';

type AIProvider = 'openai' | 'anthropic' | 'ollama';

interface Settings {
  provider: AIProvider;
  apiKey: string;
  hasApiKey: boolean;
  model: string;
  embeddingModel: string;
  baseUrl?: string;
}

const PROVIDER_MODELS: Record<AIProvider, { chat: string[]; embedding: string[] }> = {
  openai: {
    chat: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    embedding: ['text-embedding-3-small', 'text-embedding-3-large', 'text-embedding-ada-002'],
  },
  anthropic: {
    chat: ['claude-sonnet-4-20250514', 'claude-3-5-sonnet-20241022', 'claude-3-haiku-20240307'],
    embedding: [], // Anthropic doesn't have embedding models, would use OpenAI
  },
  ollama: {
    chat: ['llama3.2', 'llama3.1', 'mistral', 'codellama'],
    embedding: ['nomic-embed-text', 'mxbai-embed-large'],
  },
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newApiKey, setNewApiKey] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (!res.ok) throw new Error('Failed to fetch settings');
      const data = await res.json();
      setSettings(data);
    } catch (e) {
      setError('Failed to load settings');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;

    setSaving(true);
    setError(null);

    try {
      const payload: Record<string, string | undefined> = {
        provider: settings.provider,
        model: settings.model,
        embeddingModel: settings.embeddingModel,
        baseUrl: settings.baseUrl,
      };

      // Only send API key if user entered a new one
      if (newApiKey) {
        payload.apiKey = newApiKey;
      }

      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to save settings');

      const updated = await res.json();
      setSettings(updated);
      setNewApiKey('');
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      setError('Failed to save settings');
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleProviderChange = (provider: AIProvider) => {
    if (!settings) return;

    const models = PROVIDER_MODELS[provider];
    setSettings({
      ...settings,
      provider,
      model: models.chat[0] || '',
      embeddingModel: models.embedding[0] || settings.embeddingModel,
    });
    setNewApiKey(''); // Clear API key input when changing provider
  };

  if (loading) {
    return (
      <main className="min-h-screen p-8 max-w-2xl mx-auto bg-gray-50 dark:bg-zinc-900">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      </main>
    );
  }

  if (!settings) {
    return (
      <main className="min-h-screen p-8 max-w-2xl mx-auto bg-gray-50 dark:bg-zinc-900">
        <div className="text-center text-red-500">{error || 'Failed to load settings'}</div>
      </main>
    );
  }

  const currentModels = PROVIDER_MODELS[settings.provider];

  return (
    <main className="min-h-screen p-8 max-w-2xl mx-auto bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-gray-100">
      <header className="mb-8">
        <Link 
          href="/" 
          className="inline-flex items-center text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Link>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Configure your AI provider for auto-tagging and search</p>
      </header>

      <div className="space-y-6">
        {/* Provider Selection */}
        <section className="bg-white dark:bg-zinc-800 rounded-lg p-6 border dark:border-zinc-700">
          <h2 className="text-lg font-semibold mb-4">AI Provider</h2>
          
          <div className="grid grid-cols-3 gap-3">
            {(['openai', 'anthropic', 'ollama'] as AIProvider[]).map((provider) => (
              <button
                key={provider}
                onClick={() => handleProviderChange(provider)}
                className={`p-4 rounded-lg border-2 transition-colors text-center capitalize ${
                  settings.provider === provider
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-zinc-600 hover:border-gray-300 dark:hover:border-zinc-500'
                }`}
              >
                {provider}
              </button>
            ))}
          </div>
        </section>

        {/* API Key */}
        <section className="bg-white dark:bg-zinc-800 rounded-lg p-6 border dark:border-zinc-700">
          <h2 className="text-lg font-semibold mb-4">API Key</h2>
          
          {settings.hasApiKey && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              Current key: {settings.apiKey}
            </p>
          )}
          
          <input
            type="password"
            value={newApiKey}
            onChange={(e) => setNewApiKey(e.target.value)}
            placeholder={settings.hasApiKey ? 'Enter new key to replace' : 'Enter your API key'}
            className="w-full px-4 py-2 border rounded-lg dark:bg-zinc-700 dark:border-zinc-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
          
          {settings.provider === 'ollama' && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Ollama runs locally — no API key needed unless you have a custom setup
            </p>
          )}
        </section>

        {/* Ollama Base URL */}
        {settings.provider === 'ollama' && (
          <section className="bg-white dark:bg-zinc-800 rounded-lg p-6 border dark:border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">Ollama Server URL</h2>
            <input
              type="url"
              value={settings.baseUrl || ''}
              onChange={(e) => setSettings({ ...settings, baseUrl: e.target.value })}
              placeholder="http://localhost:11434"
              className="w-full px-4 py-2 border rounded-lg dark:bg-zinc-700 dark:border-zinc-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </section>
        )}

        {/* Model Selection */}
        <section className="bg-white dark:bg-zinc-800 rounded-lg p-6 border dark:border-zinc-700">
          <h2 className="text-lg font-semibold mb-4">Models</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Chat Model (for tagging)
              </label>
              <select
                value={settings.model}
                onChange={(e) => setSettings({ ...settings, model: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg dark:bg-zinc-700 dark:border-zinc-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                {currentModels.chat.map((model) => (
                  <option key={model} value={model}>{model}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Embedding Model (for search)
              </label>
              {currentModels.embedding.length > 0 ? (
                <select
                  value={settings.embeddingModel}
                  onChange={(e) => setSettings({ ...settings, embeddingModel: e.target.value })}
                  className="w-full px-4 py-2 border rounded-lg dark:bg-zinc-700 dark:border-zinc-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  {currentModels.embedding.map((model) => (
                    <option key={model} value={model}>{model}</option>
                  ))}
                </select>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400 py-2">
                  {settings.provider === 'anthropic' 
                    ? 'Anthropic does not provide embedding models. OpenAI embeddings will be used.'
                    : 'No embedding models available for this provider.'}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg">
            {error}
          </div>
        )}

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Saving...
            </>
          ) : saved ? (
            <>
              <Check className="w-4 h-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Settings
            </>
          )}
        </button>
      </div>
    </main>
  );
}
