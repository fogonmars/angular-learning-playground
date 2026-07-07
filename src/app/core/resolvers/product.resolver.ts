import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Product } from '../models/product.model';
import { ProductService } from '../services/product.service';

/**
 * =============================================================================
 * CONCEPT: Route Resolver — functional `ResolveFn`
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * A resolver runs BEFORE a route activates and PRE-FETCHES data. The Router
 * waits for the returned Observable to emit, then stores the value in the
 * route's `data`, and only then creates the component.
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Avoiding the "component renders empty, then flashes in data" problem. The
 * component can render with data already present. Trade-off: navigation waits
 * for the data (slightly slower transition, no loading spinner needed).
 *
 * WHERE IT'S USED
 * ---------------
 * `app.routes.ts` on `/products/:id`: `resolve: { product: productResolver }`.
 * `product-detail.component.ts` then reads `route.snapshot.data['product']`.
 *
 * `route.paramMap.get('id')` reads the `:id` segment from the URL.
 */
export const productResolver: ResolveFn<Product> = (route) => {
  const productService = inject(ProductService);
  const id = Number(route.paramMap.get('id'));
  return productService.getProduct(id);
};
