import { InjectionToken } from '@angular/core';

/**
 * =============================================================================
 * CONCEPT: Dependency Injection with `InjectionToken`
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * DI normally injects CLASSES by their type. But you can't use a TypeScript
 * interface or a plain object literal as a DI key (interfaces vanish at
 * runtime). An `InjectionToken` is a runtime-safe, strongly-typed KEY for
 * injecting non-class values (config objects, primitives, functions).
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Supplying environment/config values (API base URL, cache TTL, feature flags)
 * through DI, so they can be overridden per environment WITHOUT changing code.
 *
 * WHERE IT'S USED
 * ---------------
 *  - Provided in `app.config.ts` (browser: relative `/api`).
 *  - Overridden in `app.config.server.ts` (SSR: absolute API URL).
 *  - Consumed via `inject(APP_CONFIG)` in `cache.service.ts` and
 *    `product.service.ts`.
 *
 * The `factory` below gives a sensible DEFAULT if no explicit provider is set.
 */
export interface AppConfig {
  /** Base path for API calls. Goes through the dev proxy in development. */
  apiBaseUrl: string;
  /** Default cache time-to-live in milliseconds. */
  cacheTtlMs: number;
  featureFlags: {
    enableExperimentalRxjs: boolean;
  };
}

export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG', {
  // A factory gives a sensible default if nothing is explicitly provided.
  providedIn: 'root',
  factory: (): AppConfig => ({
    apiBaseUrl: '/api',
    cacheTtlMs: 30_000,
    featureFlags: { enableExperimentalRxjs: true },
  }),
});
