-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Main items table
CREATE TABLE IF NOT EXISTS items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  content_type VARCHAR(50) NOT NULL, -- 'text', 'url', 'code', 'image'
  
  -- Metadata (extracted or user-provided)
  title VARCHAR(500),
  url VARCHAR(2000),
  language VARCHAR(50), -- for code
  image_url VARCHAR(2000),
  
  -- AI-generated
  tags TEXT[], -- auto-generated tags
  embedding vector(1536), -- adjust dimension based on model
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Index for vector similarity search (if it doesn't exist)
-- Note: ivfflat indexing usually requires some data to be effective, 
-- but we can create it. IF NOT EXISTS is not standard for INDEX in older Postgres 
-- but works in newer. Or we can just try/catch in script.
-- For simplicity in dev, we might skip the index creation until we have data, 
-- or use a conditional block. 
-- However, standard pgvector usage:
CREATE INDEX IF NOT EXISTS items_embedding_idx ON items USING ivfflat (embedding vector_cosine_ops);

-- Settings table (for AI provider config)
CREATE TABLE IF NOT EXISTS settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW()
);
