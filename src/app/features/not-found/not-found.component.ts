import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * CONCEPT: wildcard/fallback route component. Matched by the `path: '**'` route
 * in app.routes.ts when no other route matches (a 404 page). Also renders during
 * SSR, so unknown URLs return a proper server-rendered 404 page.
 * WHERE USED: the `**` catch-all route.
 */
@Component({
  selector: 'app-not-found',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <h1>404</h1>
    <p>That page doesn't exist.</p>
    <a routerLink="/">← back home</a>
  `,
  styles: [`a { color: #2563eb; text-decoration: none; }`],
})
export class NotFoundComponent {}
