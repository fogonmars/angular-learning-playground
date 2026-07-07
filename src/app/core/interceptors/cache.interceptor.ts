import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { of, tap } from 'rxjs';
import { CacheService } from '../services/cache.service';
import { LoggerService } from '../services/logger.service';

/**
 * =============================================================================
 * CONCEPT: HTTP Interceptor — CACHING (the headline "caching" feature)
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * An interceptor that transparently caches GET responses in memory so repeated
 * requests for the same URL (within a TTL) never touch the network.
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Performance + fewer redundant network calls. Components/services stay totally
 * unaware — they just call `http.get(...)`; caching happens beneath them.
 *
 * WHERE IT'S USED
 * ---------------
 * Registered LAST in the `app.config.ts` interceptor chain (auth → logging →
 * cache). It's placed last so cache hits still get logged/authed consistently.
 * The Products page (`product-list.component.ts`) demonstrates it: reopen the
 * page within 30s and the request is served from cache (watch the console logs
 * and the "Cache entries" counter).
 *
 * HOW IT WORKS
 * ------------
 *  - Only GET is cacheable (POST/PUT/etc. change state — never cache those).
 *  - CACHE HIT: return the stored response wrapped in `of(...)`, which
 *    short-circuits the chain — `next()` is never called, so no network hit.
 *  - CACHE MISS: forward with `next()`, and on the way back `tap` the response
 *    into the cache. TTL/expiry logic lives in `CacheService`.
 */
export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  const cache = inject(CacheService);
  const logger = inject(LoggerService);

  // Never cache mutations — only idempotent reads.
  if (req.method !== 'GET') {
    return next(req);
  }

  // `urlWithParams` includes query string, so different queries cache separately.
  const cached = cache.get(req.urlWithParams);
  if (cached) {
    logger.log(`CACHE HIT  → ${req.urlWithParams}`);
    // `of(value)` creates an Observable that emits once and completes — this is
    // how we return a synchronous cached value into an async pipeline.
    return of(cached.clone());
  }

  logger.log(`CACHE MISS → ${req.urlWithParams}`);
  return next(req).pipe(
    tap((event) => {
      // Store only the final response object (not progress events).
      if (event instanceof HttpResponse) {
        cache.put(req.urlWithParams, event.clone());
      }
    }),
  );
};
