import { bindings, defineConfig } from '@cloudflare/config';
import { boardOrigin } from './public/site.js';

export default defineConfig({
  worker: {
    name: 'modelcost-token-year',
    compatibilityDate: '2026-12-31',
    entrypoint: './worker/index.js',
    domains: [new URL(boardOrigin).hostname],
    workersDev: false,
    assets: { runWorkerFirst: ['/api/*'] },
    env: {
      DB: bindings.d1({ name: 'modelcost-year-2026' }),
      // Per operation and location. Keep in sync with the request weights in worker/index.js.
      LIMITER: bindings.rateLimit({ namespace: '612319', simple: { limit: 1800, period: 60 } }),
    },
    // The board should not retain request metadata in application logs.
    observability: { enabled: false },
  },
});
