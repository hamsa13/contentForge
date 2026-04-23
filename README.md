# ✦ ContentForge — AI Content Generation Platform

A full-stack AI-powered content platform built with React + Node.js + Groq API.

## Features

| Tool | Description |
|------|-------------|
| 📝 **Blog Generator** | Long-form articles, how-tos, listicles with streaming output |
| 🔍 **SEO Analyzer** | Score content, get fixes, meta suggestions, content gaps |
| 📣 **Marketing Copy** | Ads, email sequences, landing pages, social posts, press releases |
| 💡 **Content Ideas** | Trending topics with outlines, traffic estimates, keywords |
| 🔑 **Keyword Research** | Primary + long-tail keywords, questions, content angles |
| 📅 **Content Calendar** | Multi-platform weekly content plans |
| 🎙️ **Brand Voice** | Analyze content to define brand personality & tone |
| ✏️ **Content Rewriter** | Improve, simplify, expand, or rewrite any content |
| 🏷️ **Meta Generator** | SEO titles, descriptions, OG tags, JSON-LD schema |

---

## Project Structure

```
contentforge/
├── public/
│   └── index.html
├── src/
│   ├── App.js                    # Router + app shell
│   ├── index.js                  # React entry point
│   ├── styles/
│   │   └── global.css            # Design system & all styles
│   ├── hooks/
│   │   └── useStream.js          # SSE streaming hook
│   ├── components/
│   │   ├── layout/
│   │   │   └── Layout.js         # Sidebar + topbar layout
│   │   └── shared/
│   │       └── StreamOutput.js   # Streaming markdown output panel
│   └── pages/
│       ├── Dashboard.js
│       ├── BlogGenerator.js
│       ├── SeoAnalyzer.js
│       ├── MarketingCopy.js
│       ├── ContentIdeas.js
│       ├── KeywordResearch.js
│       ├── ContentCalendar.js
│       ├── BrandVoice.js
│       ├── ContentRewriter.js
│       └── MetaGenerator.js
├── server/
│   ├── index.js                  # Express API server (all routes)
│   └── package.json
├── package.json
├── .env.example
└── README.md
```

---

## Setup

### 1. Get a Groq API Key
- Go to [console.groq.com](https://console.groq.com)
- Create an API key

### 2. Clone / open the project in VS Code
```bash
cd contentforge
```

### 3. Create your `.env` file
```bash
cp .env.example .env
```
Then edit `.env` and add your key:
```
GROQ_API_KEY=gsk_...
GROQ_MODEL=llama-3.3-70b-versatile
```

### 4. Install frontend dependencies
```bash
npm install
```

### 5. Install server dependencies
```bash
cd server
npm install
cd ..
```

### 6. Run both servers together
```bash
npm run dev
```

This starts:
- **React frontend** on `http://localhost:3000`
- **Express API server** on `http://localhost:3001`

Or run them separately:
```bash
# Terminal 1 — Frontend
npm start

# Terminal 2 — Backend
node server/index.js
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/blog/generate` | Stream blog article |
| POST | `/api/seo/analyze` | SEO analysis (JSON) |
| POST | `/api/seo/meta` | Meta tag generation (JSON) |
| POST | `/api/seo/keywords` | Keyword research (JSON) |
| POST | `/api/marketing/generate` | Stream marketing copy |
| POST | `/api/ideas/generate` | Content ideas (JSON) |
| POST | `/api/content/rewrite` | Stream rewritten content |
| POST | `/api/calendar/generate` | Content calendar (JSON) |
| POST | `/api/brand/voice` | Brand voice analysis (JSON) |
| GET  | `/api/health` | Health check |

---

## Tech Stack

- **Frontend**: React 18, React Router 6, react-markdown, framer-motion, lucide-react
- **Backend**: Node.js, Express, Groq chat completions API
- **Streaming**: Server-Sent Events (SSE) for real-time text generation
- **Rate Limiting**: express-rate-limit (30 req/min)
- **Styling**: Pure CSS with CSS variables (no Tailwind dependency)

---

## Customization

### Change the model
In `.env`, update `GROQ_MODEL` to another Groq chat model.

### Add a new tool
1. Add a route in `server/index.js`
2. Create a new page in `src/pages/`
3. Add it to the `NAV` array in `src/components/layout/Layout.js`
4. Add the route in `src/App.js`

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `GROQ_API_KEY` | Your Groq API key (required) |
| `GROQ_MODEL` | Groq chat model (default: llama-3.3-70b-versatile) |
| `PORT` | Server port (default: 3001) |
| `REACT_APP_API_URL` | API base URL (default: http://localhost:3001) |
