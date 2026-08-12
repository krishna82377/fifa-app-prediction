/**
 * Vercel serverless entry point.
 *
 * Vercel treats anything in this folder as a serverless function, so the whole
 * Express backend in backend/app.js runs on Vercel as one function. The rewrites
 * in vercel.json route every /api/* request here, and Express sees the original
 * path (e.g. /api/matches) because it was created with `express()`.
 *
 * Locally this file is never used: run `npm run dev:api` to boot backend/index.js.
 */
import app from "../backend/app.js";

export default app;
