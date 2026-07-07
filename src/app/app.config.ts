import {
  ApplicationConfig,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideClientHydration } from '@angular/platform-browser';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { APP_CONFIG } from './core/tokens/app-config.token';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { cacheInterceptor } from './core/interceptors/cache.interceptor';
import { loggingInterceptor } from './core/interceptors/logging.interceptor';

/**
 * =============================================================================
 * CONCEPT: Application-wide providers (standalone bootstrap, no AppModule)
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * In standalone Angular there is no root `NgModule`. Instead, everything the app
 * needs application-wide is registered here as an array of "providers" and
 * passed to `bootstrapApplication` in `main.ts`. Think of this as the app's
 * root dependency-injection container.
 *
 * WHERE USED: imported by `main.ts` (browser) and merged by
 * `app.config.server.ts` (SSR).
 *
 * Each provider below, and what it's for:
 */
export const appConfig: ApplicationConfig = {
  providers: [
    // Zone.js change detection with event coalescing: batches multiple DOM
    // events fired in the same tick into ONE change-detection run (perf win).
    provideZoneChangeDetection({ eventCoalescing: true }),

    // ROUTING: registers the route table. `withComponentInputBinding()` binds
    // route params / query params / resolved data straight to component
    // `@Input()`s / `input()`s of the same name — no manual ActivatedRoute code.
    provideRouter(routes, withComponentInputBinding()),

    // SSR HYDRATION: on the client, reuse the server-rendered DOM instead of
    // destroying and re-rendering it. Removes flicker and keeps SSR fast.
    provideClientHydration(),

    // HTTP: sets up HttpClient.
    //  - withFetch(): use the modern `fetch` API (required/best for SSR).
    //  - withInterceptors([...]): a chain of FUNCTIONAL interceptors that every
    //    request passes through, IN ORDER:
    //        auth  → attaches Authorization header
    //        logging → measures timing / logs status
    //        cache → serves GETs from an in-memory TTL cache
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor, loggingInterceptor, cacheInterceptor]),
    ),

    // DEPENDENCY INJECTION with an InjectionToken: supplies typed app config
    // (API base URL, cache TTL, feature flags). Overridden for SSR in
    // app.config.server.ts to use an absolute API URL.
    {
      provide: APP_CONFIG,
      useValue: {
        apiBaseUrl: '/api',
        cacheTtlMs: 30_000,
        featureFlags: { enableExperimentalRxjs: true },
      },
    },
  ],
};
