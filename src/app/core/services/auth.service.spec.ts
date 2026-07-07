import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

/**
 * =============================================================================
 * UNIT TEST: AuthService (a signal-backed service)
 * =============================================================================
 *
 * WHAT WE VERIFY: the state transitions of a service built on signals. Because
 * signals are synchronous, we just call methods and read the signal — no async
 * plumbing needed. This shows how testable signal-based state is.
 */
describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  it('starts logged out', () => {
    expect(service.isLoggedIn()).toBe(false);
    expect(service.currentUser()).toBeNull();
  });

  it('login() sets the current user', () => {
    service.login('Grace Hopper');
    expect(service.isLoggedIn()).toBe(true);
    expect(service.currentUser()?.name).toBe('Grace Hopper');
  });

  it('logout() clears the current user', () => {
    service.login();
    service.logout();
    expect(service.isLoggedIn()).toBe(false);
  });
});
