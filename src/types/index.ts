export type ContentType = 'text' | 'url' | 'code' | 'image';

export interface Item {
  id: string;
  content: string;
  content_type: ContentType;
  title?: string | null;
  url?: string | null;
  language?: string | null;
  image_url?: string | null;
  tags: string[];
  embedding?: number[]; // vector
  created_at: Date;
  updated_at: Date;
}

export type NewItem = Omit<Item, 'id' | 'created_at' | 'updated_at' | 'tags' | 'embedding'> & {
  tags?: string[];
  embedding?: number[];
};

export interface SearchResult extends Item {
  similarity?: number;
}
