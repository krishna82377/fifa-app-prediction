# FIFA Prediction App

React + TypeScript + Vite frontend with a separate Express backend, split into
two workspaces so each runs on its own port and deploys cleanly to Vercel.

## Structure

```
.
├── frontend/   # Vite + React app (port 5173 in dev)
├── backend/    # Express API (port 8788 in dev)
├── api/        # Vercel serverless entry (re-exports backend/app.js)
└── vercel.json # Vercel build + routing config
```

## Local development

Backend and frontend run separately in two terminals.

```bash
# Everything at once (API on 8788 + web on 5173)
npm run dev

# ...or run them separately in two terminals
# Terminal 1 — API on http://localhost:8788
npm run dev:api

# Terminal 2 — web app on http://localhost:5173
npm run dev:web
```

The Vite dev server proxies `/api/*` to `http://localhost:8788` (see
`frontend/vite.config.ts`), so the frontend always talks to `/api` as if it
were same-origin.

### Other commands

```bash
npm run build   # builds the frontend to frontend/dist
npm run lint    # lints the frontend
```

## Deployment (Vercel)

One Vercel project, root directory = repo root.

- `buildCommand`: `npm run build` → builds `frontend/` to `frontend/dist`
- `outputDirectory`: `frontend/dist`
- The Express app in `backend/app.js` is served as a serverless function via
  `api/index.js`, so `node server/index.js` (a long-running process) is never
  run on Vercel — that's what the old setup got wrong.

`vercel.json` rewrites:

- `/api/*` → the serverless function (Express sees the original path)
- anything else → `/index.html` (SPA fallback)

The backend's `server/index.js`-style runner lives at `backend/index.js` and is
used for local dev only. Set `API_LATENCY=0` on Vercel if you want to disable
the simulated latency in production.
