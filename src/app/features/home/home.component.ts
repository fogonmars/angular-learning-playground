import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AsyncPipe } from '@angular/common';
import { map } from 'rxjs';
import { CardComponent } from '../../shared/components/card/card.component';
import { HighlightDirective } from '../../shared/directives/highlight.directive';

interface ConceptLink {
  title: string;
  description: string;
  route: string;
}

/**
 * CONCEPT: Landing page. Demonstrates reading QUERY PARAMS reactively as an
 * Observable (`route.queryParamMap` + `async` pipe) to show the
 * "login required" message that the `authGuard` redirects with. Also uses
 * `routerLink` navigation and the shared `<app-card>` + `appHighlight`.
 * WHERE USED: the `/` (home) route.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CardComponent, HighlightDirective, AsyncPipe, RouterLink],
  template: `
    <h1>Angular Learning Playground</h1>
    <p class="lead">
      A single project touching Angular core, RxJS, routing, forms, HTTP,
      caching, a dev proxy and server-side rendering (SSR).
    </p>

    @if (loginRequired$ | async) {
      <p class="alert" appHighlight="#ffe3e3">
        That page requires you to be logged in. Use the “Log in” button in the nav.
      </p>
    }

    <div class="grid">
      @for (concept of concepts; track concept.route) {
        <app-card [heading]="concept.title">
          <a card-actions [routerLink]="concept.route">open →</a>
          <p>{{ concept.description }}</p>
        </app-card>
      }
    </div>
  `,
  styles: [
    `
      .lead { color: #475569; max-width: 60ch; }
      .alert { padding: 0.75rem 1rem; border-radius: 8px; }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
        gap: 1rem;
        margin-top: 1.5rem;
      }
      a { color: #2563eb; text-decoration: none; font-weight: 600; }
    `,
  ],
})
export class HomeComponent {
  private readonly route = inject(ActivatedRoute);

  /** CONCEPT: reading query params reactively as an Observable. */
  readonly loginRequired$ = this.route.queryParamMap.pipe(
    map((params) => params.get('reason') === 'login-required'),
  );

  readonly concepts: ConceptLink[] = [
    { title: 'Core Concepts', description: 'Signals, lifecycle hooks, @Input/@Output, ViewChild, two-way binding.', route: '/core-concepts' },
    { title: 'Directives & Pipes', description: 'Custom attribute & structural directives, pure pipes.', route: '/directives-pipes' },
    { title: 'RxJS', description: 'Subjects, higher-order operators, debounced search, combineLatest.', route: '/rxjs' },
    { title: 'Forms', description: 'Reactive forms with validation and template-driven forms.', route: '/forms' },
    { title: 'HTTP + Caching', description: 'HttpClient through a proxy, interceptors and a TTL cache.', route: '/products' },
    { title: 'Lazy Dashboard', description: 'Lazy-loaded route protected by a functional guard.', route: '/dashboard' },
  ];
}
