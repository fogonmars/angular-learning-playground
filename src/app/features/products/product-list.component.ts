import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, Observable, of } from 'rxjs';
import { Product } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { CacheService } from '../../core/services/cache.service';
import { CartStateService } from '../../core/services/cart-state.service';
import { CardComponent } from '../../shared/components/card/card.component';
import { TruncatePipe } from '../../shared/pipes/truncate.pipe';
import { FilterByPipe } from '../../shared/pipes/filter-by.pipe';
import { CurrencyPipe } from '@angular/common';

/**
 * =============================================================================
 * CONCEPT HUB: HTTP + Caching + Proxy + reactive rendering, all together
 * =============================================================================
 *
 * WHAT THIS PAGE SHOWS (and where each concept lives)
 * ---------------------------------------------------
 *  - HTTP DATA FETCH: `ProductService.getProducts()` → `HttpClient.get('/api/posts')`.
 *  - PROXY: that `/api` call is forwarded to JSONPlaceholder by the dev proxy
 *    (`proxy.conf.json`) in development, or the Express proxy (`server.ts`) in
 *    production/SSR.
 *  - INTERCEPTOR CHAIN: the request passes through auth → logging → cache.
 *  - CACHING: reopen this page within the TTL and the request is served from
 *    `CacheService` (no network). The "Cache entries" counter and "Clear cache"
 *    button make it observable.
 *  - `toSignal`: converts the HTTP Observable into a signal for the template
 *    (with `catchError` so a failed/offline fetch degrades to an empty list).
 *  - SIGNAL state + `filterBy` pipe: category filtering.
 *  - Injecting the shared `CartStateService` signal store (Add to cart).
 *
 * WHERE USED: the `/products` route.
 */
@Component({
  selector: 'app-product-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CardComponent, TruncatePipe, FilterByPipe, CurrencyPipe],
  template: `
    <div class="header">
      <h1>Products</h1>
      <div class="cart">🛒 {{ cart.itemCount() }} items — {{ cart.total() | currency }}</div>
    </div>

    <p class="hint">
      Data is fetched from <code>/api/posts</code> via the dev proxy, passes
      through auth/logging interceptors, and is cached for
      {{ '30s' }} by the cache interceptor. Cache entries:
      <strong>{{ cacheSize() }}</strong>.
    </p>

    <div class="controls">
      <label>
        Category:
        <select (change)="setCategory($any($event.target).value)">
          <option value="">all</option>
          @for (c of categories; track c) { <option [value]="c">{{ c }}</option> }
        </select>
      </label>
      <button (click)="clearCache()">Clear cache</button>
    </div>

    @if (products() === null) {
      <p>Loading…</p>
    } @else if (products()!.length === 0) {
      <p>No products.</p>
    } @else {
      <div class="grid">
        @for (p of products()! | filterBy:'category':selectedCategory(); track p.id) {
          <app-card [heading]="p.title | truncate:40">
            <a card-actions [routerLink]="['/products', p.id]">details →</a>
            <p class="cat">{{ p.category }}</p>
            <p>{{ p.description | truncate:90 }}</p>
            <div class="foot">
              <strong>{{ p.price | currency }}</strong>
              <button (click)="cart.add(p)">Add to cart</button>
            </div>
          </app-card>
        }
      </div>
    }
  `,
  styles: [
    `
      .header { display: flex; justify-content: space-between; align-items: center; }
      .cart { font-weight: 600; }
      .hint { color: #64748b; font-size: 0.9rem; max-width: 70ch; }
      .controls { display: flex; gap: 1rem; align-items: center; margin: 1rem 0; }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1rem; }
      .cat { text-transform: uppercase; font-size: 0.7rem; letter-spacing: 0.05em; color: #7c3aed; }
      .foot { display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem; }
      button, select { padding: 0.4rem 0.7rem; border-radius: 6px; border: 1px solid #cbd5e1; cursor: pointer; }
    `,
  ],
})
export class ProductListComponent {
  private readonly productService = inject(ProductService);
  private readonly cacheService = inject(CacheService);
  readonly cart = inject(CartStateService);

  readonly categories = ['electronics', 'books', 'home', 'toys'];
  readonly selectedCategory = signal<string>('');

  private readonly products$: Observable<Product[] | null> = this.productService
    .getProducts()
    .pipe(catchError(() => of<Product[] | null>([])));

  /** CONCEPT: toSignal converts the HTTP Observable into a signal for the template. */
  readonly products = toSignal(this.products$, { initialValue: null });

  readonly cacheSize = computed(() => {
    // Read after render tick; simple accessor to surface cache size in the UI.
    return this.cacheService.size;
  });

  setCategory(value: string): void {
    this.selectedCategory.set(value);
  }

  clearCache(): void {
    this.cacheService.clear();
  }
}
