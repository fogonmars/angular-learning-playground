import { HttpInterceptorFn } from '@angular/common/http';

/**
 * =============================================================================
 * CONCEPT: HTTP Interceptor — Auth (functional style, Angular 15+)
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * An interceptor is a function that sits in the middle of EVERY outgoing HTTP
 * request and incoming response. `HttpInterceptorFn` is the modern functional
 * form (the old class-based `HttpInterceptor` still works but needs more setup).
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Cross-cutting HTTP concerns you don't want to repeat in every service:
 * auth tokens, base URLs, retries, error handling, logging, caching, etc.
 * THIS one attaches an `Authorization: Bearer <token>` header to every request.
 *
 * WHERE IT'S USED
 * ---------------
 * Registered in `app.config.ts` via
 * `provideHttpClient(withInterceptors([authInterceptor, ...]))`.
 * It runs FIRST in the chain (auth → logging → cache).
 *
 * KEY DETAIL: requests are IMMUTABLE. You never mutate `req`; you `req.clone(...)`
 * to produce a modified copy, then hand it to `next()`.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // In a real app this token would come from an AuthService / token store.
  const token = 'demo-jwt-token';

  const authReq = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });

  // `next(req)` forwards the request to the next interceptor / the backend.
  return next(authReq);
};
