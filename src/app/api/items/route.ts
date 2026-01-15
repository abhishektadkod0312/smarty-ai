import { NextResponse } from 'next/server';
import { createItem, getItems, ItemFilters } from '@/lib/items';
import { detectType } from '@/lib/detect';
import { generateTags, generateEmbedding, AIProviderError } from '@/lib/ai';
import { ContentType } from '@/types';
import { z } from 'zod';

const createItemSchema = z.object({
  content: z.string().min(1),
  tags: z.array(z.string()).optional(),
  title: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    
    const filters: ItemFilters = {};
    
    const contentType = searchParams.get('contentType');
    if (contentType && contentType !== 'all') {
      filters.contentType = contentType as ContentType;
    }
    
    const dateRange = searchParams.get('dateRange');
    if (dateRange && dateRange !== 'all') {
      filters.dateRange = dateRange as ItemFilters['dateRange'];
    }
    
    const tagsParam = searchParams.get('tags');
    if (tagsParam) {
      filters.tags = tagsParam.split(',').filter(Boolean);
    }

    const items = await getItems(filters);
    return NextResponse.json(items);
  } catch (error) {
    console.error('Failed to fetch items:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = createItemSchema.safeParse(body);
    
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const { content, tags, title: providedTitle } = result.data;
    const type = detectType(content);
    
    // Auto-extract metadata (basic)
    let title: string | null = providedTitle || null;
    let url: string | null = null;
    let language: string | null = null;
    let image_url: string | null = null;

    if (type === 'url') {
      url = content;
      // In a real app, we would fetch the title here if not provided
      if (!title) title = content; 
    } else if (type === 'code') {
      language = 'plaintext'; // Default until syntax highlighting library
    }
    
    // Truncate content for title if text and no title yet
    if (type === 'text' && !title) {
       title = content.substring(0, 50) + (content.length > 50 ? '...' : '');
    }

    // AI-powered auto-tagging and embedding generation
    let aiTags: string[] = [];
    let embedding: number[] | undefined;

    try {
      // Generate tags and embedding in parallel for speed
      const [tagsResult, embeddingResult] = await Promise.allSettled([
        generateTags(content, type),
        generateEmbedding(content),
      ]);

      if (tagsResult.status === 'fulfilled') {
        aiTags = tagsResult.value;
      } else {
        console.warn('Failed to generate tags:', tagsResult.reason);
      }

      if (embeddingResult.status === 'fulfilled') {
        embedding = embeddingResult.value;
      } else {
        console.warn('Failed to generate embedding:', embeddingResult.reason);
      }
    } catch (error) {
      // Log but don't fail - AI features are optional
      if (error instanceof AIProviderError) {
        console.warn(`AI provider error (${error.provider}):`, error.message);
      } else {
        console.warn('AI processing error:', error);
      }
    }

    // Merge user-provided tags with AI-generated tags (user tags take priority)
    const finalTags = [...new Set([...(tags || []), ...aiTags])];

    const item = await createItem({
      content,
      content_type: type,
      tags: finalTags,
      title,
      url,
      language,
      image_url,
      embedding,
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error('Failed to create item:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
