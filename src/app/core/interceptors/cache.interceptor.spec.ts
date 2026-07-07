import { TestBed } from '@angular/core/testing';
import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { cacheInterceptor } from './cache.interceptor';
import { APP_CONFIG } from '../tokens/app-config.token';

/**
 * =============================================================================
 * INTEGRATION TEST: cacheInterceptor wired into a real HttpClient
 * =============================================================================
 *
 * WHY THIS IS "INTEGRATION" (not pure unit)
 * -----------------------------------------
 * We don't call the interceptor function directly — we register it exactly like
 * production (`withInterceptors`) and exercise it through the real `HttpClient`
 * pipeline + a mocked backend. That proves the WIRING works, not just the logic.
 *
 * WHAT WE VERIFY
 * --------------
 *  - First GET → a real (mocked) network request is made.
 *  - Second identical GET (within TTL) → served from cache, NO network request.
 *  - A POST is never cached (mutations always hit the network).
 */
describe('cacheInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([cacheInterceptor])),
        provideHttpClientTesting(),
        {
          provide: APP_CONFIG,
          useValue: {
            apiBaseUrl: '/api',
            cacheTtlMs: 60_000,
            featureFlags: { enableExperimentalRxjs: false },
          },
        },
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('serves the second identical GET from cache (no second request)', () => {
    // 1st call → real request, we flush a response into the cache.
    http.get('/api/posts').subscribe();
    httpMock.expectOne('/api/posts').flush([{ id: 1 }]);

    // 2nd call → should be a CACHE HIT: assert NO request reaches the backend.
    let cached: unknown;
    http.get('/api/posts').subscribe((res) => (cached = res));
    httpMock.expectNone('/api/posts');

    expect(cached).toEqual([{ id: 1 }]);
  });

  it('does not cache POST requests', () => {
    http.post('/api/posts', { title: 'x' }).subscribe();
    httpMock.expectOne('/api/posts').flush({});

    http.post('/api/posts', { title: 'x' }).subscribe();
    // A second request DOES reach the backend → not cached.
    httpMock.expectOne('/api/posts').flush({});
  });
});
