# AI Tool Finder — Standalone

A self-contained full-stack web app that helps users discover and compare 80+ AI tools across 20 categories. Runs with plain **npm** — no Replit required.

## Stack

- **Frontend**: React 19 + Vite 7 + TailwindCSS 4 + shadcn/ui
- **Backend**: Express 5 + Pino logger
- **No database** — tools are static in-memory data (`server/data/tools.ts`)

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy and edit env (optional — defaults work out of the box)
cp .env.example .env

# 3. Start dev mode (frontend + backend run concurrently)
npm run dev
```

- Frontend: http://localhost:5173
- API server: http://localhost:3001

The Vite dev server proxies `/api` requests to the Express server automatically.

## Production Build

```bash
# Build both frontend and backend
npm run build

# Start the production server (serves API + static frontend)
NODE_ENV=production PORT=3001 npm start
```

Then open http://localhost:3001.

## Project Structure

```
standalone/
├── src/                    # React frontend
│   ├── pages/              # Home, Browse, Compare, ToolDetail, Results, History
│   ├── components/         # UI components (shadcn/ui + custom)
│   └── lib/
│       ├── api-client/     # Inlined API client (hooks + fetch)
│       └── SearchContext.tsx
├── server/                 # Express backend
│   ├── index.ts            # Entry point — listens on PORT (default 3001)
│   ├── app.ts              # Express app setup
│   ├── routes/             # API route handlers
│   ├── data/tools.ts       # All 80+ AI tools (in-memory)
│   └── lib/api-zod.ts      # Zod validation schemas
├── vite.config.ts          # Vite config (no Replit plugins)
├── tsconfig.json           # Frontend TypeScript config
├── tsconfig.server.json    # Server TypeScript config
└── package.json            # All deps with pinned real versions
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Port for the API server |
| `NODE_ENV` | `development` | Set to `production` to serve the built frontend |
| `LOG_LEVEL` | `info` | Pino log level |

## Adding or Editing Tools

Edit `server/data/tools.ts`. The `allTools` array holds every tool object. Changes are picked up on the next server restart.

## Notes

- No authentication, no database, no paid services required.
- Session-based search history is stored in-memory (resets on server restart).
- The `@/` import alias maps to `src/` (configured in both `vite.config.ts` and `tsconfig.json`).
