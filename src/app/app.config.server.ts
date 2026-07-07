import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { appConfig } from './app.config';
import { APP_CONFIG } from './core/tokens/app-config.token';

/**
 * =============================================================================
 * CONCEPT: Server-side rendering (SSR) configuration + platform-specific DI
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * `mergeApplicationConfig` merges these SSR-only providers on top of the shared
 * browser `appConfig`. So the server gets EVERYTHING the browser gets, PLUS the
 * providers below. This file is used only by `main.server.ts` during SSR.
 *
 * `provideServerRendering()` swaps in the server-flavoured platform (DOM
 * emulation, server-side rendering support). Required for SSR to work.
 *
 * WHY WE OVERRIDE APP_CONFIG HERE (platform-specific Dependency Injection)
 * -----------------------------------------------------------------------
 * The exact same component code runs on BOTH the browser and the server, but it
 * needs a DIFFERENT API base URL in each place:
 *
 *   - Browser: uses the RELATIVE base `/api` (from app.config.ts). In dev the
 *     Angular dev-proxy forwards it; in prod the Express proxy (server.ts) does.
 *   - Server (SSR): Node's `fetch` REQUIRES an ABSOLUTE URL — a relative `/api`
 *     would throw "Failed to parse URL". So we inject the absolute origin here.
 *
 * Because Angular DI resolves the LAST provider for a token, this server value
 * wins during SSR while the browser keeps its own value. Same token, two values,
 * chosen per platform — a classic use of DI for environment differences.
 *
 * ALTERNATIVE: instead of hitting the backend directly during SSR, you could
 * point this at `http://localhost:<port>/api` so SSR requests also flow through
 * the Express proxy in server.ts. Direct is simpler and avoids a self-call.
 */
const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    {
      provide: APP_CONFIG,
      useValue: {
        apiBaseUrl: 'https://jsonplaceholder.typicode.com',
        cacheTtlMs: 30_000,
        featureFlags: { enableExperimentalRxjs: true },
      },
    },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
