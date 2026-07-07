import { inject, Injectable } from '@angular/core';
import { HttpResponse } from '@angular/common/http';
import { APP_CONFIG } from '../tokens/app-config.token';

interface CacheEntry {
  response: HttpResponse<unknown>;
  storedAt: number;
}

/**
 * =============================================================================
 * CONCEPT: Caching store (backs the cacheInterceptor)
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * A tiny in-memory key/value cache (keyed by request URL) where each entry has a
 * timestamp and expires after a configurable TTL (time-to-live).
 *
 * WHAT IT'S USED FOR
 * ------------------
 * The actual storage engine used by `cache.interceptor.ts`. Splitting the store
 * (this service) from the policy (the interceptor) keeps each piece testable and
 * reusable — you could inject `CacheService` anywhere to cache other things too.
 *
 * WHERE IT'S USED
 * ---------------
 *  - `cache.interceptor.ts` (get/put on every GET).
 *  - `product-list.component.ts` (reads `.size`, calls `.clear()` for the demo).
 *
 * DI NOTES
 * --------
 *  - `@Injectable({ providedIn: 'root' })` → a single shared instance app-wide.
 *  - `inject(APP_CONFIG)` pulls the TTL from the app config token, so the cache
 *    duration is configuration-driven, not hard-coded.
 */
// @Injectable marks the class as available for DI.
//   providedIn options:
//     'root'     → one app-wide singleton, tree-shakable (most common).
//     'platform' → shared across multiple Angular apps on the page.
//     'any'      → a separate instance per lazy-loaded injector.
//     SomeModule → tied to that NgModule's lifetime.
//   Omit `providedIn` and instead list the class in a `providers` array
//   (in app.config.ts, a route, or a component) to scope it more narrowly.
@Injectable({ providedIn: 'root' })
export class CacheService {
  private readonly store = new Map<string, CacheEntry>();
  private readonly config = inject(APP_CONFIG);

  /** Return a cached response if present AND not expired; otherwise undefined. */
  get(key: string): HttpResponse<unknown> | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      return undefined;
    }

    const isExpired = Date.now() - entry.storedAt > this.config.cacheTtlMs;
    if (isExpired) {
      this.store.delete(key); // evict stale entry lazily on read.
      return undefined;
    }
    return entry.response;
  }

  put(key: string, response: HttpResponse<unknown>): void {
    this.store.set(key, { response, storedAt: Date.now() });
  }

  clear(): void {
    this.store.clear();
  }

  get size(): number {
    return this.store.size;
  }
}
