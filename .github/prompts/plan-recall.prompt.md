# Recall — AI-Powered Personal Knowledge Base

## Vision
A PWA where you paste/drop *anything*, AI auto-detects the type, generates tags, creates embeddings — and later you search with natural language to find it instantly.

**Philosophy:** *Just save it. AI handles the rest.*

---

## Tech Stack

| Layer | Choice |
|-------|--------|
| **Frontend** | React/Next.js (PWA-ready) |
| **Backend** | Node.js or Python (FastAPI) |
| **Database** | PostgreSQL + pgvector (storage + embeddings) |
| **AI Layer** | Pluggable providers (OpenAI, Anthropic, Ollama, etc.) — user-configurable |
| **Auth** | TBD (single-user vs multi-user) |

---

## Core Features (MVP)

### 1. Smart Paste Detection
When user pastes/drops content, auto-detect type:
- **URL** → fetch title, description, favicon
- **Code** → detect language, syntax highlight
- **Image** → store + allow caption input
- **Plain text** → save as-is

### 2. Auto-Tagging (on save, async)
- Send content to configured AI provider
- Generate 3-5 relevant tags automatically
- Store tags with the item

### 3. Embedding Generation (on save, async)
- Generate vector embedding of content
- Store in pgvector for similarity search

### 4. Semantic Search
- User types natural language query
- Query → embedding → similarity search in pgvector
- Return ranked results with relevance scores
- Optional: AI-generated summary of results

### 5. Filters & Browse
- Filter by date range
- Filter by content type (text, url, code, image)
- Filter by auto-generated tags
- Simple list/grid view of all items

### 6. Settings Page
- AI Provider selection (dropdown: OpenAI, Anthropic, Ollama, custom)
- API key input (encrypted storage)
- Model selection per provider
- Embedding model selection

---

## Data Model (PostgreSQL)

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Main items table
CREATE TABLE items (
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

-- Index for vector similarity search
CREATE INDEX ON items USING ivfflat (embedding vector_cosine_ops);

-- Settings table (for AI provider config)
CREATE TABLE settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## API Endpoints

```
POST   /api/items          — Create new item (smart detection)
GET    /api/items          — List items (with filters)
GET    /api/items/:id      — Get single item
DELETE /api/items/:id      — Delete item

POST   /api/search         — Semantic search
GET    /api/tags           — List all auto-generated tags

GET    /api/settings       — Get current settings
PUT    /api/settings       — Update settings (AI provider, keys, etc.)
```

---

## UI Screens

### 1. Main View
- Large input area at top (paste anything)
- "Save" button
- Recent items list below
- Search bar (prominent)

### 2. Search Results
- Query input at top
- Results as cards with:
  - Content preview
  - Auto-tags as chips
  - Content type icon
  - Date saved
- Click to expand full content

### 3. Settings
- AI Provider configuration
- API key management
- Model preferences

---

## Open Questions

1. **Auth for MVP?**
   - [ ] Yes (multi-user ready from day 1)
   - [ ] No (single-user, add later)

2. **Deployment target?**
   - [ ] Self-hosted (Docker Compose)
   - [ ] Cloud service (Vercel + managed Postgres)
   - [ ] Both options documented

3. **Name confirmed?**
   - [ ] Recall
   - [ ] Stash
   - [ ] Smarty
   - [ ] Other: ___________

---

## Implementation Phases

### Phase 1: Foundation
- [ ] Project setup (Next.js + PostgreSQL + pgvector)
- [ ] Basic item CRUD
- [ ] Simple paste detection (URL vs text vs code)
- [ ] Manual tagging as fallback

### Phase 2: AI Integration
- [ ] Pluggable AI provider system
- [ ] Settings UI for provider config
- [ ] Auto-tagging on save
- [ ] Embedding generation

### Phase 3: Smart Search
- [ ] Semantic search with pgvector
- [ ] Search results UI
- [ ] Filters (date, type, tags)

### Phase 4: Polish
- [ ] PWA manifest + offline support
- [ ] URL preview fetching
- [ ] Code syntax highlighting
- [ ] Image upload + storage

---

## Notes

- Keep it simple — no organization needed, AI handles discoverability
- User configures AI provider (not hardcoded)
- PostgreSQL + pgvector = single database for everything
- PWA = installable, works offline (for cached items)
