import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * =============================================================================
 * CONCEPT: Route Guard — functional `CanActivateFn`
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * A guard is a function the Router runs BEFORE activating a route. If it returns
 * `true` the navigation proceeds; `false` cancels it; a `UrlTree` REDIRECTS.
 * `CanActivateFn` is the modern functional form (replaces class-based guards).
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Authorization / access control — blocking pages the user shouldn't see
 * (auth, roles, feature flags, unsaved-changes prompts via CanDeactivate, etc.).
 *
 * WHERE IT'S USED
 * ---------------
 * `app.routes.ts` on the `/dashboard` route: `canActivate: [authGuard]`.
 * Try it: visit /dashboard while logged out → you're redirected home with a
 * `?reason=login-required` query param that the Home page reads and displays.
 *
 * `inject()` lets us grab services inside this plain function (guards run in an
 * injection context).
 */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isLoggedIn()) {
    return true;
  }

  // Returning a UrlTree performs a redirect instead of a silent block.
  return router.createUrlTree(['/'], {
    queryParams: { reason: 'login-required' },
  });
};
