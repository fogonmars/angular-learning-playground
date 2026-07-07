import { computed, Injectable, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Product } from '../models/product.model';

interface CartLine {
  product: Product;
  quantity: number;
}

/**
 * =============================================================================
 * CONCEPT: Signal-based state management (Angular 16+) + RxJS interop
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * A lightweight "store": a service holding shared, reactive state using signals.
 * This is the modern alternative to a `BehaviorSubject`-backed store or NgRx for
 * simple cases.
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Holding the shopping cart so ANY component can read/update it and stay in sync
 * automatically — no @Input/@Output plumbing between unrelated components.
 *
 * WHERE IT'S USED
 * ---------------
 *  - `app.component` (nav shows the cart count badge)
 *  - `product-list.component` (Add to cart, shows count + total)
 *  - `dashboard-overview.component` (lists cart lines)
 *
 * BUILDING BLOCKS
 * ---------------
 *  - `signal()`      → writable reactive state (the source of truth).
 *  - `.asReadonly()` → expose read-only view so only THIS service can mutate it.
 *  - `computed()`    → derived values (count, total) recalculated on demand,
 *                       memoized until dependencies change.
 *  - `toObservable()`→ bridge a signal into an RxJS stream for consumers that
 *                       still prefer Observables (interop both ways exists).
 */
@Injectable({ providedIn: 'root' })
export class CartStateService {
  private readonly linesSignal = signal<CartLine[]>([]);

  /** Public read-only view of the state. */
  readonly lines = this.linesSignal.asReadonly();

  /** Derived state — recomputed only when `lines` changes. */
  readonly itemCount = computed(() =>
    this.linesSignal().reduce((sum, line) => sum + line.quantity, 0),
  );

  readonly total = computed(() =>
    Number(
      this.linesSignal()
        .reduce((sum, line) => sum + line.product.price * line.quantity, 0)
        .toFixed(2),
    ),
  );

  /** RxJS interop: expose the item count as a stream. */
  readonly itemCount$ = toObservable(this.itemCount);

  add(product: Product): void {
    this.linesSignal.update((lines) => {
      const existing = lines.find((line) => line.product.id === product.id);
      if (existing) {
        return lines.map((line) =>
          line.product.id === product.id
            ? { ...line, quantity: line.quantity + 1 }
            : line,
        );
      }
      return [...lines, { product, quantity: 1 }];
    });
  }

  remove(productId: number): void {
    this.linesSignal.update((lines) =>
      lines.filter((line) => line.product.id !== productId),
    );
  }

  clear(): void {
    this.linesSignal.set([]);
  }
}
