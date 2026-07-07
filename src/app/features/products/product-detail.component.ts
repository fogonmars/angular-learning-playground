import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { Product } from '../../core/models/product.model';
import { CardComponent } from '../../shared/components/card/card.component';

/**
 * =============================================================================
 * CONCEPT: consuming a route RESOLVER's pre-fetched data
 * =============================================================================
 *
 * WHAT IT IS: this detail page doesn't fetch its own data. The `productResolver`
 * (see core/resolvers) runs BEFORE the route activates, fetches the product, and
 * the Router places it in `route.snapshot.data['product']`.
 *
 * WHAT IT'S USED FOR: rendering with data already present (no loading spinner /
 * empty flash), because the Router waited for the resolver to finish.
 *
 * WHERE USED: the `/products/:id` route (linked from the product list).
 */
@Component({
  selector: 'app-product-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CurrencyPipe, CardComponent],
  template: `
    <a routerLink="/products">← back to products</a>
    <app-card [heading]="product.title">
      <p class="cat">{{ product.category }}</p>
      <p>{{ product.description }}</p>
      <p class="price">{{ product.price | currency }}</p>
    </app-card>
  `,
  styles: [
    `
      a { color: #2563eb; text-decoration: none; }
      app-card { display: block; margin-top: 1rem; }
      .cat { text-transform: uppercase; color: #7c3aed; font-size: 0.75rem; }
      .price { font-size: 1.5rem; font-weight: 700; }
    `,
  ],
})
export class ProductDetailComponent {
  private readonly route = inject(ActivatedRoute);
  readonly product = this.route.snapshot.data['product'] as Product;
}
