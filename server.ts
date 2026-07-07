/**
 * =============================================================================
 * SSR (Server-Side Rendering) Express server + PRODUCTION API PROXY
 * =============================================================================
 *
 * WHAT THIS FILE IS
 * -----------------
 * When you run `npm run serve:ssr:learn-angular`, this Express app boots. For
 * every incoming request it:
 *   1. Proxies `/api/*` calls to the real backend (see "PROXY" below).
 *   2. Serves prerendered / static browser assets from `dist/.../browser`.
 *   3. For any other route, renders the Angular app to HTML *on the server*
 *      using `@angular/ssr`'s `CommonEngine`, then sends fully-formed HTML.
 * The browser later "hydrates" that HTML (see `provideClientHydration()`).
 *
 * WHY SSR
 * -------
 * - Faster First Contentful Paint (HTML arrives ready-to-paint).
 * - SEO: crawlers get real content instead of an empty `<app-root>`.
 * - Better social link previews (Open Graph tags render server-side).
 *
 * WHY A PROXY *HERE* (in Express)
 * -------------------------------
 * The dev proxy in `proxy.conf.json` ONLY exists while running `ng serve`.
 * In production that dev server is gone, so the browser's `/api/*` calls would
 * 404. This Express proxy is the PRODUCTION equivalent: it forwards `/api/*` to
 * the backend so the same relative URLs keep working after deployment.
 *
 * ALTERNATIVE OPTIONS for talking to the backend (see README for details):
 *   (A) This Express reverse-proxy  ← implemented here, best for SSR apps.
 *   (B) Point Angular directly at an absolute API URL (CORS must be enabled).
 *   (C) A dedicated API gateway / nginx sitting in front of this Node server.
 *   (D) Serverless/edge functions under `/api` (e.g. Vercel/Netlify functions).
 */
import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { createProxyMiddleware } from 'http-proxy-middleware';
import bootstrap from './src/main.server';

/**
 * The upstream API. In a real project this comes from an environment variable
 * (e.g. `process.env['API_TARGET']`) so each environment (staging/prod) differs
 * without a code change.
 */
const API_TARGET =
  process.env['API_TARGET'] ?? 'https://jsonplaceholder.typicode.com';

// The Express app is exported so it can also be reused by serverless Functions.
export function app(): express.Express {
  const server = express();
  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');
  const indexHtml = join(serverDistFolder, 'index.server.html');

  const commonEngine = new CommonEngine();

  server.set('view engine', 'html');
  server.set('views', browserDistFolder);

  // ---------------------------------------------------------------------------
  // PROXY (production): forward `/api/*` → real backend.
  //   - `changeOrigin: true` rewrites the Host header to the target's host.
  //   - `pathRewrite` strips the `/api` prefix so `/api/posts` → `/posts`.
  // This mirrors what `proxy.conf.json` does during development.
  // NOTE: register this BEFORE the Angular catch-all so it isn't swallowed.
  // ---------------------------------------------------------------------------
  server.use(
    '/api',
    createProxyMiddleware({
      target: API_TARGET,
      changeOrigin: true,
      pathRewrite: { '^/api': '' },
    }),
  );

  // ---------------------------------------------------------------------------
  // STATIC: serve compiled browser assets (JS/CSS/images) with long caching.
  // `index: 'index.html'` is disabled so `/` still goes through Angular SSR.
  // ---------------------------------------------------------------------------
  server.get(
    '**',
    express.static(browserDistFolder, {
      maxAge: '1y',
      index: 'index.html',
    }),
  );

  // ---------------------------------------------------------------------------
  // SSR: everything else is rendered by Angular on the server.
  // We pass the incoming URL and provide APP_BASE_HREF so routing works.
  // ---------------------------------------------------------------------------
  server.get('**', (req, res, next) => {
    const { protocol, originalUrl, baseUrl, headers } = req;

    commonEngine
      .render({
        bootstrap,
        documentFilePath: indexHtml,
        url: `${protocol}://${headers.host}${originalUrl}`,
        publicPath: browserDistFolder,
        providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
      })
      .then((html) => res.send(html))
      .catch((err) => next(err));
  });

  return server;
}

function run(): void {
  const port = process.env['PORT'] || 4000;

  const server = app();
  server.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
    console.log(`Proxying /api  ->  ${API_TARGET}`);
  });
}

run();
