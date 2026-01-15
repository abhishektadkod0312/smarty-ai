import { NextResponse } from 'next/server';
import { searchItems, searchItemsByText } from '@/lib/items';
import { generateEmbedding, AIProviderError } from '@/lib/ai';
import { z } from 'zod';

const searchSchema = z.object({
  query: z.string().min(1).max(1000),
  limit: z.number().min(1).max(100).optional().default(20),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = searchSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const { query, limit } = result.data;

    try {
      // Generate embedding for the search query
      const queryEmbedding = await generateEmbedding(query);
      
      // Perform semantic search
      const results = await searchItems(queryEmbedding, limit);
      
      return NextResponse.json({
        results,
        searchType: 'semantic',
        query,
      });
    } catch (error) {
      // If AI provider fails, fall back to text search
      if (error instanceof AIProviderError) {
        console.warn(`AI search failed (${error.provider}), falling back to text search:`, error.message);
        
        const results = await searchItemsByText(query, limit);
        
        return NextResponse.json({
          results,
          searchType: 'text',
          query,
          warning: 'Semantic search unavailable. Using text search instead.',
        });
      }
      throw error;
    }
  } catch (error) {
    console.error('Search failed:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
