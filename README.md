# Recall

**Just save it. AI handles the rest.**

Recall is an AI-powered personal knowledge base where you paste/drop *anything* — text, URLs, code snippets, images — and AI automatically tags it and creates embeddings for semantic search. Later, search with natural language to find exactly what you saved.

---

## Features

- 📋 **Smart Paste Detection** — Automatically detects URLs, code, images, or plain text
- 🏷️ **AI Auto-Tagging** — Generates relevant tags using your configured AI provider
- 🔍 **Semantic Search** — Find content using natural language queries
- 🎛️ **Filters** — Filter by content type, date range, or tags
- 📱 **PWA Ready** — Install on mobile/desktop, works offline
- 🔌 **Pluggable AI** — Choose OpenAI, Anthropic, or Ollama (local)

---

## Getting Started

### Prerequisites

- Node.js 18+
- Docker (for PostgreSQL)
- An AI provider API key (OpenAI, Anthropic, or local Ollama)

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

```bash
# Start PostgreSQL + pgvector
docker-compose up -d

# Run migrations
npm run db:migrate
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Usage Guide

### Saving Content

1. **Paste anything** into the input box at the top of the page
2. Click **Save** (or press Enter)
3. Recall automatically:
   - Detects the content type (text, URL, code, image)
   - Generates 3-5 relevant tags using AI
   - Creates an embedding for semantic search
4. Your item appears in the list below

#### Supported Content Types

| Type | Detection | Example |
|------|-----------|---------|
| **URL** | Starts with `http://` or `https://` | `https://github.com/...` |
| **Code** | Contains code patterns (`function`, `const`, `{`, etc.) | `const x = 42;` |
| **Image** | Base64 image data or image URL | `data:image/png;base64,...` |
| **Text** | Everything else | Meeting notes, ideas, quotes |

### Searching

1. Type a **natural language query** in the search bar
   - Example: *"that recipe with pasta"*
   - Example: *"javascript async function"*
2. Press **Search** or hit Enter
3. Results are ranked by **semantic similarity** (not just keyword matching)
4. Each result shows a **match percentage**

> **Tip:** Semantic search finds conceptually similar content, not just exact matches. Searching for "cooking tips" can find your pasta recipe!

### Filtering

Click the **Filters** button to narrow down your items:

- **Content Type**: Show only URLs, code, text, or images
- **Date Range**: Today, this week, this month, or all time
- **Tags**: Select one or more AI-generated tags

Filters work with both the main list and search results.

### Settings

Click the **⚙️ gear icon** in the top right to configure:

#### AI Provider

Choose your AI backend:

| Provider | Best For | Requirements |
|----------|----------|--------------|
| **OpenAI** | Best quality, easy setup | API key |
| **Anthropic** | Alternative to OpenAI | API key (uses OpenAI for embeddings) |
| **Ollama** | Privacy, free, local | Ollama installed locally |

#### Models

- **Chat Model**: Used for generating tags (e.g., `gpt-4o-mini`, `claude-sonnet-4-20250514`)
- **Embedding Model**: Used for semantic search (e.g., `text-embedding-3-small`)

#### Setup Examples

**OpenAI:**
1. Get an API key from [platform.openai.com](https://platform.openai.com)
2. Select "OpenAI" as provider
3. Paste your API key
4. Save

**Ollama (Local):**
1. Install Ollama: `brew install ollama` (macOS)
2. Pull models: `ollama pull llama3.2 && ollama pull nomic-embed-text`
3. Select "Ollama" as provider
4. Ensure base URL is `http://localhost:11434`
5. Save

---

## Installing as PWA

Recall is a Progressive Web App — install it for a native app experience:

### Desktop (Chrome/Edge)
1. Click the install icon in the address bar
2. Or: Menu → "Install Recall..."

### Mobile (iOS)
1. Open in Safari
2. Tap Share → "Add to Home Screen"

### Mobile (Android)
1. Open in Chrome
2. Tap Menu → "Add to Home Screen"

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 15+ (App Router), React, Tailwind CSS |
| **Backend** | Next.js API Routes |
| **Database** | PostgreSQL + pgvector |
| **AI** | OpenAI, Anthropic, or Ollama |
| **Icons** | Lucide React |

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main page
│   ├── settings/page.tsx     # Settings page
│   └── api/
│       ├── items/            # CRUD endpoints
│       ├── search/           # Semantic search
│       ├── settings/         # AI configuration
│       └── tags/             # List all tags
├── components/
│   ├── PasteInput.tsx        # Content input box
│   ├── SearchBar.tsx         # Search input
│   ├── Filters.tsx           # Filter dropdown
│   ├── ItemList.tsx          # Grid of items
│   └── ItemCard.tsx          # Single item card
└── lib/
    ├── ai/                   # AI provider implementations
    ├── db.ts                 # Database connection
    ├── items.ts              # Item CRUD + search
    └── settings.ts           # Settings management
```

---

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/items` | GET | List items (supports `?contentType=`, `?dateRange=`, `?tags=`) |
| `/api/items` | POST | Create item `{ content, tags?, title? }` |
| `/api/items/:id` | GET | Get single item |
| `/api/items/:id` | DELETE | Delete item |
| `/api/search` | POST | Semantic search `{ query, limit? }` |
| `/api/tags` | GET | List all unique tags |
| `/api/settings` | GET | Get AI settings |
| `/api/settings` | PUT | Update AI settings |

---

## Troubleshooting

### "Failed to connect to database"
- Ensure Docker is running: `docker ps`
- Restart the database: `docker-compose down && docker-compose up -d`

### AI features not working
- Check Settings → ensure API key is entered
- For Ollama: ensure it's running (`ollama serve`)
- Check browser console for error messages

### Search returns no results
- Items need embeddings — older items saved before AI was configured won't have them
- Try text search (falls back automatically if AI unavailable)

---

## License

MIT
