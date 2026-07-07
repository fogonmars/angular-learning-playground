import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ProductService } from './product.service';
import { APP_CONFIG } from '../tokens/app-config.token';
import { RawPost } from '../models/product.model';

/**
 * =============================================================================
 * UNIT TEST: ProductService with a MOCKED HTTP backend
 * =============================================================================
 *
 * WHAT'S SPECIAL HERE
 * -------------------
 * We test HTTP code WITHOUT hitting the network. Angular's
 * `provideHttpClientTesting()` swaps the real HTTP backend for a fake one, and
 * `HttpTestingController` lets us:
 *   - assert that the EXACT expected request was made (`expectOne`),
 *   - respond with fake data (`req.flush(...)`),
 *   - assert no unexpected requests remain (`verify()`).
 *
 * WHAT WE VERIFY: that `getProducts()` calls the right URL and MAPS the raw API
 * shape into our `Product` domain model (price + category are derived).
 */
describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: APP_CONFIG,
          useValue: {
            apiBaseUrl: '/api',
            cacheTtlMs: 1000,
            featureFlags: { enableExperimentalRxjs: false },
          },
        },
      ],
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  // Fails the test if any request was made but never answered/asserted.
  afterEach(() => httpMock.verify());

  it('GETs /api/posts and maps posts → products', () => {
    const fakePosts: RawPost[] = [
      { id: 1, userId: 1, title: 'Hello', body: 'World' },
    ];

    let result: unknown;
    service.getProducts().subscribe((products) => (result = products));

    // Assert the request, then respond with fake data.
    const req = httpMock.expectOne('/api/posts');
    expect(req.request.method).toBe('GET');
    req.flush(fakePosts);

    expect(result).toEqual([
      jasmine.objectContaining({
        id: 1,
        title: 'Hello',
        description: 'World',
        category: jasmine.any(String),
        price: jasmine.any(Number),
      }),
    ]);
  });

  it('getProduct(id) hits /api/posts/:id', () => {
    service.getProduct(5).subscribe();
    const req = httpMock.expectOne('/api/posts/5');
    expect(req.request.method).toBe('GET');
    req.flush({ id: 5, userId: 1, title: 't', body: 'b' } as RawPost);
  });
});
