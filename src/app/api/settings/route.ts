import { NextResponse } from 'next/server';
import { getAISettings, updateAISettings, maskApiKey, AISettings } from '@/lib/settings';
import { z } from 'zod';

const updateSettingsSchema = z.object({
  provider: z.enum(['openai', 'anthropic', 'ollama']).optional(),
  apiKey: z.string().optional(),
  model: z.string().optional(),
  embeddingModel: z.string().optional(),
  baseUrl: z.string().url().optional().or(z.literal('')),
});

export async function GET() {
  try {
    const settings = await getAISettings();
    
    // Return settings with masked API key for security
    return NextResponse.json({
      ...settings,
      apiKey: maskApiKey(settings.apiKey),
      hasApiKey: !!settings.apiKey,
    });
  } catch (error) {
    console.error('Failed to fetch settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const result = updateSettingsSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const updates: Partial<AISettings> = {};
    
    // Only include fields that were actually provided
    if (result.data.provider !== undefined) updates.provider = result.data.provider;
    if (result.data.model !== undefined) updates.model = result.data.model;
    if (result.data.embeddingModel !== undefined) updates.embeddingModel = result.data.embeddingModel;
    if (result.data.baseUrl !== undefined) updates.baseUrl = result.data.baseUrl || undefined;
    
    // Only update API key if a new one is provided (not masked)
    if (result.data.apiKey && !result.data.apiKey.startsWith('••••')) {
      updates.apiKey = result.data.apiKey;
    }

    const updated = await updateAISettings(updates);

    // Return with masked API key
    return NextResponse.json({
      ...updated,
      apiKey: maskApiKey(updated.apiKey),
      hasApiKey: !!updated.apiKey,
    });
  } catch (error) {
    console.error('Failed to update settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
