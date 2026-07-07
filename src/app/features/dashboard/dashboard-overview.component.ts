import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CartStateService } from '../../core/services/cart-state.service';
import { CurrencyPipe } from '@angular/common';

/**
 * CONCEPT: a lazily-loaded CHILD route component. Reads the shared cart signal
 * store to render live totals — showing how unrelated components share state via
 * a signal service. WHERE USED: `/dashboard/overview`.
 */
@Component({
  selector: 'app-dashboard-overview',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe],
  template: `
    <h2>Overview</h2>
    <ul>
      <li>Items in cart: <strong>{{ cart.itemCount() }}</strong></li>
      <li>Cart total: <strong>{{ cart.total() | currency }}</strong></li>
    </ul>
    @if (cart.lines().length === 0) {
      <p>Your cart is empty. Add products from the Products page.</p>
    } @else {
      <ul>
        @for (line of cart.lines(); track line.product.id) {
          <li>{{ line.product.title }} × {{ line.quantity }}</li>
        }
      </ul>
    }
  `,
})
export class DashboardOverviewComponent {
  readonly cart = inject(CartStateService);
}
