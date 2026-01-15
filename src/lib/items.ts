import pool from './db';
import { Item, NewItem, SearchResult, ContentType } from '@/types';

export interface ItemFilters {
  contentType?: ContentType | 'all';
  dateRange?: 'all' | 'today' | 'week' | 'month';
  tags?: string[];
}

export async function getItems(filters?: ItemFilters): Promise<Item[]> {
  const conditions: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (filters?.contentType && filters.contentType !== 'all') {
    conditions.push(`content_type = $${paramIndex++}`);
    values.push(filters.contentType);
  }

  if (filters?.dateRange && filters.dateRange !== 'all') {
    const now = new Date();
    let dateFrom: Date;
    
    switch (filters.dateRange) {
      case 'today':
        dateFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        dateFrom = new Date(0);
    }
    
    conditions.push(`created_at >= $${paramIndex++}`);
    values.push(dateFrom);
  }

  if (filters?.tags && filters.tags.length > 0) {
    conditions.push(`tags && $${paramIndex++}`);
    values.push(filters.tags);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `SELECT * FROM items ${whereClause} ORDER BY created_at DESC`;
  
  const result = await pool.query<Item>(query, values);
  return result.rows;
}

/**
 * Get all unique tags from items
 */
export async function getAllTags(): Promise<string[]> {
  const result = await pool.query<{ tag: string }>(
    `SELECT DISTINCT unnest(tags) AS tag FROM items ORDER BY tag`
  );
  return result.rows.map(r => r.tag);
}

export async function createItem(item: NewItem): Promise<Item> {
  const { content, content_type, title, url, language, image_url, tags = [], embedding } = item;
  
  const query = `
    INSERT INTO items (
      content, content_type, title, url, language, image_url, tags, embedding
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8
    ) RETURNING *
  `;
  
  // Format embedding for pgvector (string representation or array depending on driver)
  // pg node driver usually handles array maps.
  // pgvector needs specific format if not handled by type parser.
  // But let's assume pg + pgvector extension handles arrays if we cast? 
  // Actually, usually we pass string like '[1,2,3]'.
  const embeddingVal = embedding ? JSON.stringify(embedding) : null; 
  // Wait, pgvector usually takes string '[...]' or using pgvector library.
  // For simplicity, let's look at how to insert vector.
  // It's usually a string representation.
  
  const values = [
    content, content_type, title, url, language, image_url, tags, embeddingVal
  ];

  const result = await pool.query<Item>(query, values);
  return result.rows[0];
}

export async function getItem(id: string): Promise<Item | null> {
  const result = await pool.query<Item>('SELECT * FROM items WHERE id = $1', [id]);
  return result.rows[0] || null;
}

export async function deleteItem(id: string): Promise<boolean> {
  const result = await pool.query('DELETE FROM items WHERE id = $1', [id]);
  return result.rowCount ? result.rowCount > 0 : false;
}

/**
 * Search items using vector similarity (semantic search)
 * Returns items ranked by similarity to the query embedding
 */
export async function searchItems(
  queryEmbedding: number[],
  limit: number = 20
): Promise<SearchResult[]> {
  const embeddingStr = JSON.stringify(queryEmbedding);
  
  const query = `
    SELECT 
      *,
      1 - (embedding <=> $1::vector) AS similarity
    FROM items
    WHERE embedding IS NOT NULL
    ORDER BY embedding <=> $1::vector
    LIMIT $2
  `;
  
  const result = await pool.query<SearchResult>(query, [embeddingStr, limit]);
  return result.rows;
}

/**
 * Search items by text (fallback when no embedding available)
 * Uses simple ILIKE matching on content and title
 */
export async function searchItemsByText(
  query: string,
  limit: number = 20
): Promise<Item[]> {
  const searchPattern = `%${query}%`;
  
  const sql = `
    SELECT * FROM items
    WHERE content ILIKE $1 OR title ILIKE $1
    ORDER BY created_at DESC
    LIMIT $2
  `;
  
  const result = await pool.query<Item>(sql, [searchPattern, limit]);
  return result.rows;
}
