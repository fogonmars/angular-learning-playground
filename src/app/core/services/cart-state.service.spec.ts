import { TestBed } from '@angular/core/testing';
import { CartStateService } from './cart-state.service';
import { Product } from '../models/product.model';

/**
 * =============================================================================
 * UNIT TEST: CartStateService (signals + computed derived state)
 * =============================================================================
 *
 * WHAT WE VERIFY: that mutating the store updates the derived `computed()`
 * signals (itemCount, total) correctly — including the "increment existing line"
 * branch. Great example of how signal stores are trivially unit-testable.
 */
describe('CartStateService', () => {
  let service: CartStateService;

  const product = (id: number, price: number): Product => ({
    id,
    title: `P${id}`,
    description: '',
    price,
    category: 'books',
  });

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartStateService);
  });

  it('starts empty', () => {
    expect(service.itemCount()).toBe(0);
    expect(service.total()).toBe(0);
  });

  it('adds items and derives count + total', () => {
    service.add(product(1, 10));
    service.add(product(2, 5));
    expect(service.itemCount()).toBe(2);
    expect(service.total()).toBe(15);
  });

  it('increments quantity when the same product is added twice', () => {
    service.add(product(1, 10));
    service.add(product(1, 10));
    expect(service.lines().length).toBe(1);
    expect(service.itemCount()).toBe(2);
    expect(service.total()).toBe(20);
  });

  it('remove() and clear() update derived state', () => {
    service.add(product(1, 10));
    service.add(product(2, 5));
    service.remove(1);
    expect(service.total()).toBe(5);
    service.clear();
    expect(service.itemCount()).toBe(0);
  });
});
