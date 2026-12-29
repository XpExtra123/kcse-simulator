import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';

/**
 * Local Vite dev middleware so `/api/live-market` runs identically during `npm run dev`
 * as it does in production on Vercel Functions.
 */
function localLiveMarketApiPlugin(): Plugin {
  let cachedJson: string | null = null;
  let cachedAt = 0;

  return {
    name: 'kcse-local-live-market-api',
    configureServer(server) {
      server.middlewares.use('/api/live-market', async (req, res) => {
        const forceRefresh = req.url?.includes('refresh=1');
        const now = Date.now();
        if (!forceRefresh && cachedJson && now - cachedAt < 180_000) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(cachedJson);
          return;
        }
        try {
          const mod = await server.ssrLoadModule('/api/live-market.ts');
          const payload = await mod.buildLiveMarketPayload();
          cachedJson = JSON.stringify(payload);
          cachedAt = Date.now();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(cachedJson);
        } catch (err) {
          res.statusCode = 502;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              error: 'Local live market fetch failed',
              detail: err instanceof Error ? err.message : String(err),
            })
          );
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localLiveMarketApiPlugin()],
});
