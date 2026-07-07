/**
 * =============================================================================
 * REFERENCE (education-only): HttpClient — every request option & feature
 * =============================================================================
 *
 * Docs: https://angular.dev/guide/http
 *       https://angular.dev/guide/http/making-requests
 *       https://angular.dev/guide/http/setup
 */
import { inject, Injectable } from '@angular/core';
import {
  HttpClient,
  HttpContext,
  HttpContextToken,
  HttpHeaders,
  HttpParams,
  HttpResponse,
} from '@angular/common/http';
import { Observable } from 'rxjs';

// A context token lets you pass per-request metadata to interceptors.
export const SKIP_CACHE = new HttpContextToken<boolean>(() => false);

@Injectable({ providedIn: 'root' })
export class HttpReference {
  private readonly http = inject(HttpClient);

  // ---------------------------------------------------------------------------
  // BASIC VERBS — typed responses. GET/POST/PUT/PATCH/DELETE/HEAD/OPTIONS/JSONP.
  // ---------------------------------------------------------------------------
  getJson(): Observable<{ id: number }> {
    return this.http.get<{ id: number }>('/api/item/1');
  }

  post(): Observable<unknown> {
    return this.http.post('/api/item', { name: 'x' });
  }

  // ---------------------------------------------------------------------------
  // FULL OPTIONS OBJECT — headers, params, context, observe, responseType, etc.
  // ---------------------------------------------------------------------------
  advancedGet(): Observable<HttpResponse<Blob>> {
    const headers = new HttpHeaders({ 'X-Custom': 'value' }).set('Accept', 'application/json');

    // HttpParams is IMMUTABLE — set/append return a NEW instance.
    const params = new HttpParams().set('page', 1).append('tag', 'a').append('tag', 'b');

    const context = new HttpContext().set(SKIP_CACHE, true);

    return this.http.get('/api/report', {
      headers,
      params,
      context, // read by interceptors via req.context.get(SKIP_CACHE)
      reportProgress: true, // emit HttpEvents for upload/download progress
      observe: 'response', // 'body' (default) | 'response' | 'events'
      responseType: 'blob', // 'json' (default) | 'text' | 'blob' | 'arraybuffer'
      withCredentials: true, // send cookies cross-origin
      // transferCache: true, // reuse SSR-fetched responses on the client
    });
  }

  // ---------------------------------------------------------------------------
  // OBSERVE MODES:
  //   observe:'body'     → emits the parsed body (default)
  //   observe:'response' → emits the full HttpResponse (status, headers, body)
  //   observe:'events'   → emits every HttpEvent (progress, sent, response...)
  // ---------------------------------------------------------------------------
  download(): Observable<unknown> {
    return this.http.get('/api/file', { observe: 'events', reportProgress: true, responseType: 'blob' });
  }
}

/**
 * SETUP & FEATURES (in app.config.ts):
 *   provideHttpClient(
 *     withFetch(),                    // use fetch() instead of XHR (best for SSR)
 *     withInterceptors([a, b]),       // functional interceptors (ordered)
 *     withInterceptorsFromDi(),       // legacy class-based interceptors via DI
 *     withXsrfConfiguration({ ... }), // customize XSRF cookie/header names
 *     withJsonpSupport(),             // enable http.jsonp(...)
 *     withRequestsMadeViaParent(),    // share interceptors with parent injector
 *   )
 *
 * TESTING: provideHttpClient() + provideHttpClientTesting() give you
 *   HttpTestingController.expectOne(url) / .flush(data) / .verify().
 *   (See core/services/product.service.spec.ts in this repo.)
 * Docs: https://angular.dev/guide/http/testing
 */
