import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, shareReplay } from 'rxjs';
import { Product, RawPost } from '../models/product.model';
import { APP_CONFIG } from '../tokens/app-config.token';

/**
 * =============================================================================
 * CONCEPT: Data service — HttpClient + RxJS transformation operators
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * A service that owns all HTTP access for "products". Components never call
 * `HttpClient` directly — they depend on this service (separation of concerns).
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Fetching data and shaping the raw API response into our domain `Product`
 * model, so the rest of the app is decoupled from the backend's JSON shape.
 *
 * WHERE IT'S USED
 * ---------------
 *  - `product-list.component.ts` (getProducts)
 *  - `product.resolver.ts` (getProduct, pre-fetch before the detail route)
 *
 * HOW REQUESTS FLOW
 * -----------------
 * `http.get('/api/posts')` → auth/logging/cache interceptors → dev proxy (or the
 * Express proxy in prod) → JSONPlaceholder. In SSR, APP_CONFIG supplies an
 * absolute URL instead of `/api`.
 *
 * RxJS OPERATORS USED
 * -------------------
 *  - `map`         → transform each RawPost into a Product (pure transformation).
 *  - `shareReplay` → multicast: if several subscribers subscribe, ONE HTTP call
 *                    is made and its last result is replayed to all of them
 *                    (`refCount: true` tears down when the last unsubscribes).
 */
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(APP_CONFIG);
  private readonly categories = ['electronics', 'books', 'home', 'toys'];

  getProducts(): Observable<Product[]> {
    return this.http.get<RawPost[]>(`${this.config.apiBaseUrl}/posts`).pipe(
      map((posts) => posts.slice(0, 12).map((post) => this.toProduct(post))),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
  }

  getProduct(id: number): Observable<Product> {
    return this.http
      .get<RawPost>(`${this.config.apiBaseUrl}/posts/${id}`)
      .pipe(map((post) => this.toProduct(post)));
  }

  /** Maps the backend's raw shape → our typed domain model. */
  private toProduct(post: RawPost): Product {
    return {
      id: post.id,
      title: post.title,
      description: post.body,
      // Deterministic pseudo values derived from the id for a stable demo.
      price: Number(((post.id * 7.5) % 200 + 9.99).toFixed(2)),
      category: this.categories[post.id % this.categories.length],
    };
  }
}
