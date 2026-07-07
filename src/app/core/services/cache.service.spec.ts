import { TestBed } from '@angular/core/testing';
import { HttpResponse } from '@angular/common/http';
import { CacheService } from './cache.service';
import { APP_CONFIG } from '../tokens/app-config.token';

/**
 * =============================================================================
 * UNIT TEST: CacheService (isolated, no HTTP, no DOM)
 * =============================================================================
 *
 * WHAT A UNIT TEST IS
 * -------------------
 * Tests ONE unit (here, a service) in isolation, with its dependencies faked or
 * configured. Fast, deterministic, and the base of the "testing pyramid"
 * (lots of unit tests, fewer integration tests, few e2e tests).
 *
 * TOOLING (comes preconfigured by the Angular CLI)
 * ------------------------------------------------
 *  - Jasmine  → the test framework: `describe` (suite), `it` (spec),
 *               `expect(...).toBe(...)` (assertions), `beforeEach` (setup).
 *  - Karma    → the runner that executes specs in a real browser.
 *  - TestBed  → Angular's testing harness: it creates a DI environment so you
 *               can `TestBed.inject(...)` services exactly as Angular would.
 *
 * WHAT WE VERIFY HERE
 * -------------------
 *  - put/get round-trips a response.
 *  - a MISS returns undefined.
 *  - an entry EXPIRES after the configured TTL (time mocked with Jasmine clock).
 */
describe('CacheService', () => {
  let service: CacheService;
  const TTL = 1000; // 1s TTL for the test

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        // Override the injected config so the TTL is small & predictable.
        {
          provide: APP_CONFIG,
          useValue: {
            apiBaseUrl: '/api',
            cacheTtlMs: TTL,
            featureFlags: { enableExperimentalRxjs: false },
          },
        },
      ],
    });
    service = TestBed.inject(CacheService);
    // Mock the clock so we control time instead of really waiting.
    jasmine.clock().install();
    jasmine.clock().mockDate(new Date(2026, 0, 1, 0, 0, 0));
  });

  afterEach(() => jasmine.clock().uninstall());

  it('stores and returns a response (cache hit)', () => {
    const res = new HttpResponse({ body: { ok: true }, status: 200 });
    service.put('/api/posts', res);

    expect(service.get('/api/posts')).toBe(res);
    expect(service.size).toBe(1);
  });

  it('returns undefined for an unknown key (cache miss)', () => {
    expect(service.get('/api/unknown')).toBeUndefined();
  });

  it('expires an entry after the TTL elapses', () => {
    service.put('/api/posts', new HttpResponse({ status: 200 }));
    expect(service.get('/api/posts')).toBeDefined();

    jasmine.clock().tick(TTL + 1); // advance mocked time past the TTL

    expect(service.get('/api/posts')).toBeUndefined();
    expect(service.size).toBe(0); // stale entry evicted on read
  });

  it('clear() empties the cache', () => {
    service.put('/a', new HttpResponse({ status: 200 }));
    service.put('/b', new HttpResponse({ status: 200 }));
    service.clear();
    expect(service.size).toBe(0);
  });
});
