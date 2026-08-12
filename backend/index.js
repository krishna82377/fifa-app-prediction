/**
 * Local dev runner for the backend.
 *
 * Starts the Express app from ./app.js on its own port (default 8788) so the
 * frontend can be developed separately against it via the Vite /api proxy.
 * On Vercel this file is not used — api/index.js serves the app instead.
 */
import "dotenv/config";
import app from "./app.js";
import { TEAMS } from "./data/teams.js";
import { MATCHES } from "./data/matches.js";
import { aiEnabled } from "./ai.js";
import { warmCrests } from "./crests.js";

const PORT = Number(process.env.PORT) || 8788;
const LATENCY = Number(process.env.API_LATENCY ?? 350);

app.listen(PORT, async () => {
  console.log(`\n  FIFA Prediction Engine API`);
  console.log(`  http://localhost:${PORT}/api/health`);
  console.log(`  ${MATCHES.length} matches · ${TEAMS.length} teams · rationale: ${aiEnabled() ? "AI" : "template"}`);
  console.log(`  latency simulation: ${LATENCY}ms`);

  // Warm the crest cache in the background. Offline after this, and it never blocks startup.
  const cached = await warmCrests(TEAMS);
  console.log(`  crests ready: ${cached}/${TEAMS.length} (cached in .cache/crests)\n`);
});
