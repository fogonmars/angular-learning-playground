import { Injectable, signal } from '@angular/core';
import { User } from '../models/user.model';

/**
 * =============================================================================
 * CONCEPT: Stateful service backed by a signal (auth state)
 * =============================================================================
 *
 * WHAT IT IS: a singleton service that tracks the currently-logged-in user in a
 * signal, exposing a read-only view plus login/logout methods.
 *
 * WHAT IT'S USED FOR: a single source of truth for "who is logged in", consumed
 * across the app without prop-drilling.
 *
 * WHERE IT'S USED:
 *  - `auth.guard.ts` reads `isLoggedIn()` to protect the /dashboard route.
 *  - `app.component` toggles login/logout and shows the user's name.
 *  - `dashboard-settings.component` renames the user.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUserSignal = signal<User | null>(null);
  readonly currentUser = this.currentUserSignal.asReadonly();

  isLoggedIn(): boolean {
    return this.currentUserSignal() !== null;
  }

  login(name = 'Ada Lovelace'): void {
    this.currentUserSignal.set({
      id: 1,
      name,
      email: 'ada@example.com',
      role: 'admin',
    });
  }

  logout(): void {
    this.currentUserSignal.set(null);
  }
}
