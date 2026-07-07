import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize, tap } from 'rxjs';
import { LoggerService } from '../services/logger.service';

/**
 * =============================================================================
 * CONCEPT: HTTP Interceptor — Logging / timing
 * =============================================================================
 *
 * WHAT IT IS: a second functional interceptor demonstrating that interceptors
 * CHAIN — the request flows through each in order, and the response flows back
 * through them in reverse.
 *
 * WHAT IT'S USED FOR: observability. Here we measure how long each request takes
 * and log the HTTP status. Real apps use this pattern for tracing, metrics, or
 * centralized error reporting.
 *
 * WHERE IT'S USED: `app.config.ts` interceptor chain, positioned SECOND
 * (auth → logging → cache).
 *
 * RxJS USED HERE:
 *  - `inject()` works inside a functional interceptor's execution context, so we
 *    can pull in the singleton `LoggerService`.
 *  - `tap`      → side-effect (log) without changing the stream.
 *  - `finalize` → runs when the stream completes OR errors (like `finally`),
 *                 perfect for "request finished, record the duration".
 */
export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const logger = inject(LoggerService);
  const startedAt = Date.now();

  return next(req).pipe(
    tap((event) => {
      // The stream emits several event types; we only care about the final
      // HttpResponse to read its status code.
      if (event instanceof HttpResponse) {
        logger.log(`HTTP ${event.status} ${req.method} ${req.url}`);
      }
    }),
    finalize(() => {
      logger.log(`HTTP ${req.method} ${req.url} took ${Date.now() - startedAt}ms`);
    }),
  );
};
