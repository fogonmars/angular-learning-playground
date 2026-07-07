import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

/**
 * =============================================================================
 * CONCEPT: Lazy-loaded feature shell + nested (child) routes
 * =============================================================================
 *
 * WHAT IT IS: a "shell" component that hosts a nested `<router-outlet />` for its
 * OWN child routes (Overview / Settings). The whole feature is defined in
 * `dashboard.routes.ts`.
 *
 * WHAT IT'S USED FOR
 *  - CODE-SPLITTING: `loadChildren` (in app.routes.ts) ships this feature in a
 *    SEPARATE JS chunk, downloaded only when the user visits /dashboard. This
 *    keeps the initial bundle small.
 *  - GUARDED ACCESS: the route is protected by `authGuard`, so you must log in.
 *  - NESTED ROUTING: `routerLinkActive` highlights the active tab.
 *
 * WHERE USED: the `/dashboard` route (and its /overview, /settings children).
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <h1>Dashboard</h1>
    <p>Welcome, <strong>{{ auth.currentUser()?.name }}</strong> (lazy-loaded & guarded).</p>
    <nav class="tabs">
      <a routerLink="overview" routerLinkActive="active">Overview</a>
      <a routerLink="settings" routerLinkActive="active">Settings</a>
    </nav>
    <router-outlet />
  `,
  styles: [
    `
      .tabs { display: flex; gap: 1rem; margin: 1rem 0; border-bottom: 1px solid #e2e8f0; }
      a { padding: 0.5rem 0; text-decoration: none; color: #64748b; border-bottom: 2px solid transparent; }
      a.active { color: #2563eb; border-bottom-color: #2563eb; font-weight: 600; }
    `,
  ],
})
export class DashboardComponent {
  readonly auth = inject(AuthService);
}
