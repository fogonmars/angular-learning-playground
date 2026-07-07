/**
 * =============================================================================
 * REFERENCE (education-only): EVERY Angular Router option, in one place
 * =============================================================================
 *
 * This file is NOT wired into the running app — it exists purely to document,
 * with real (compiling) TypeScript, ALL the options a `Route` supports and ALL
 * the ways to pass data / lazy-load / guard / match. Read it top-to-bottom as a
 * cheat-sheet. Compare with the *actual* app routes in `src/app/app.routes.ts`.
 *
 * Official docs: https://angular.dev/guide/routing
 *                https://angular.dev/api/router/Route
 */
import { Component, inject, Injectable, InjectionToken } from '@angular/core';
import {
  CanActivateFn,
  CanActivateChildFn,
  CanDeactivateFn,
  CanMatchFn,
  ResolveFn,
  Route,
  Router,
  Routes,
  UrlMatchResult,
  UrlSegment,
} from '@angular/router';
import { of } from 'rxjs';

// A couple of tiny stand-in components so the examples compile.
@Component({ standalone: true, template: `home` })
export class DemoHome {}
@Component({ standalone: true, template: `page` })
export class DemoPage {}
@Component({ standalone: true, template: `sidebar` })
export class DemoSidebar {}

// A stand-in service used to show route-scoped providers.
@Injectable()
export class FeatureScopedService {}
export const FEATURE_FLAG = new InjectionToken<boolean>('FEATURE_FLAG');

// -----------------------------------------------------------------------------
// GUARD & RESOLVER SIGNATURES — the 5 guard kinds + a resolver.
// Guards can return: boolean | UrlTree | Observable<...> | Promise<...>.
// -----------------------------------------------------------------------------

/** Runs BEFORE activating a route. Blocks/redirects access. */
export const exampleCanActivate: CanActivateFn = (route, state) => {
  const router = inject(Router);
  // return true | false | router.createUrlTree(['/login'])
  return !!route && !!state && !!router;
};

/** Runs before activating any CHILD of this route. */
export const exampleCanActivateChild: CanActivateChildFn = () => true;

/**
 * Runs before LEAVING a route — great for "unsaved changes?" prompts.
 * The generic is the component type being deactivated.
 */
export const exampleCanDeactivate: CanDeactivateFn<DemoPage> = (
  component,
  currentRoute,
  currentState,
  nextState,
) => !!component && !!currentRoute && !!currentState && !!nextState;

/**
 * Runs before the route is even MATCHED. Unlike canActivate, a failed canMatch
 * lets the router try the NEXT matching route. Also used to conditionally enable
 * lazy loading. Replaces the deprecated `canLoad`.
 */
export const exampleCanMatch: CanMatchFn = (route, segments) =>
  !!route && Array.isArray(segments);

/** Pre-fetches data before activation; value lands in `route.data`. */
export const exampleResolver: ResolveFn<{ id: number }> = (route) =>
  of({ id: Number(route.paramMap.get('id') ?? 0) });

// -----------------------------------------------------------------------------
// CUSTOM URL MATCHER — when `path` string matching isn't enough, match with code.
// Example: match any single segment that looks like a 4-digit year.
// -----------------------------------------------------------------------------
export function yearMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  if (segments.length === 1 && /^\d{4}$/.test(segments[0].path)) {
    return { consumed: segments, posParams: { year: segments[0] } };
  }
  return null; // no match → router tries the next route
}

// =============================================================================
// THE FULL ROUTE TABLE — each entry documents a different capability.
// =============================================================================
export const REFERENCE_ROUTES: Routes = [
  // ---------------------------------------------------------------------------
  // 1) EAGER component route (component is in the initial bundle).
  { path: '', component: DemoHome, pathMatch: 'full' },

  // ---------------------------------------------------------------------------
  // 2) REDIRECTS.
  //    - `pathMatch: 'full'` → redirect only when the WHOLE URL is ''.
  //    - `pathMatch: 'prefix'` (default) → redirect when the URL STARTS WITH path.
  { path: 'old-home', redirectTo: '', pathMatch: 'full' },
  { path: 'legacy', redirectTo: 'products', pathMatch: 'prefix' },
  // Function redirect (Angular 18+): compute the target dynamically.
  {
    path: 'go',
    redirectTo: (redirectData) => {
      const wanted = redirectData.queryParams['to'];
      return typeof wanted === 'string' ? `/${wanted}` : '/';
    },
  },

  // ---------------------------------------------------------------------------
  // 3) STATIC DATA + TITLE + a resolver on the same route.
  //    `data` is a fixed object; `resolve` is computed. Both readable via
  //    ActivatedRoute.data (or bound to inputs with withComponentInputBinding()).
  {
    path: 'about',
    component: DemoPage,
    title: 'About us', // static string title
    data: { animation: 'fade', roles: ['guest', 'member'] },
    resolve: { profile: exampleResolver },
  },
  // `title` can ALSO be a ResolveFn for a computed title:
  {
    path: 'dynamic-title',
    component: DemoPage,
    title: (route) => `Item ${route.paramMap.get('id') ?? '?'}`,
  },

  // ---------------------------------------------------------------------------
  // 4) ROUTE PARAMETERS (`:id`), plus paramsInheritanceStrategy note.
  //    Read via route.paramMap. Query params (?q=..) & fragment (#..) are
  //    separate and preserved/merged via NavigationExtras (see bottom).
  { path: 'product/:id', component: DemoPage, resolve: { p: exampleResolver } },
  { path: 'user/:userId/post/:postId', component: DemoPage },

  // ---------------------------------------------------------------------------
  // 5) CUSTOM MATCHER instead of `path`.
  { matcher: yearMatcher, component: DemoPage },

  // ---------------------------------------------------------------------------
  // 6) ALL FIVE GUARD TYPES on one route + runGuardsAndResolvers.
  {
    path: 'secure',
    component: DemoPage,
    canActivate: [exampleCanActivate],
    canActivateChild: [exampleCanActivateChild],
    canDeactivate: [exampleCanDeactivate],
    canMatch: [exampleCanMatch],
    // Controls when guards/resolvers re-run on same-route navigations:
    // 'paramsChange' | 'pathParamsChange' | 'paramsOrQueryParamsChange' |
    // 'pathParamsOrQueryParamsChange' | 'always' | fn
    runGuardsAndResolvers: 'paramsOrQueryParamsChange',
  },

  // ---------------------------------------------------------------------------
  // 7) ROUTE-SCOPED PROVIDERS + environment injectors.
  //    Services provided here are shared by this route and its children only —
  //    a lighter alternative to `providedIn: 'root'` for feature-local state.
  {
    path: 'feature',
    component: DemoPage,
    providers: [
      FeatureScopedService,
      { provide: FEATURE_FLAG, useValue: true },
    ],
  },

  // ---------------------------------------------------------------------------
  // 8) LAZY LOADING — three flavors.
  // 8a) Lazy a SINGLE standalone component.
  {
    path: 'lazy-one',
    loadComponent: () => import('../features/home/home.component').then((m) => m.HomeComponent),
  },
  // 8b) Lazy a whole feature's CHILD ROUTES (code-split chunk).
  {
    path: 'lazy-feature',
    canMatch: [exampleCanMatch], // gate lazy loading with canMatch
    loadChildren: () =>
      import('../features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
  },
  // 8c) Lazy an NgModule (legacy interop — still supported).
  //     loadChildren: () => import('./x.module').then(m => m.XModule),

  // ---------------------------------------------------------------------------
  // 9) CHILD ROUTES with a shared layout component (nested <router-outlet/>).
  {
    path: 'settings',
    component: DemoPage, // hosts a <router-outlet/> for the children below
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'profile' },
      { path: 'profile', component: DemoPage },
      { path: 'billing', component: DemoPage },
    ],
  },

  // ---------------------------------------------------------------------------
  // 10) NAMED (AUXILIARY) OUTLETS — render a component into a secondary outlet.
  //     Template side: <router-outlet name="sidebar"/>.
  //     URL side: /dashboard(sidebar:help)
  {
    path: 'help',
    component: DemoSidebar,
    outlet: 'sidebar', // targets <router-outlet name="sidebar"/>
  },

  // ---------------------------------------------------------------------------
  // 11) EMPTY-PATH componentless grouping — apply guards/providers/data to a set
  //     of children without introducing a layout component or URL segment.
  {
    path: '',
    canActivate: [exampleCanActivate],
    children: [
      { path: 'a', component: DemoPage },
      { path: 'b', component: DemoPage },
    ],
  },

  // ---------------------------------------------------------------------------
  // 12) WILDCARD (404) — must be LAST. `**` matches anything unmatched above.
  { path: '**', component: DemoPage },
];

/**
 * -----------------------------------------------------------------------------
 * WAYS TO PASS DATA INTO/BETWEEN ROUTES (summary)
 * -----------------------------------------------------------------------------
 * 1. Route params        /product/:id            → route.paramMap
 * 2. Query params        /list?page=2&sort=asc    → route.queryParamMap
 * 3. Fragment            /docs#section            → route.fragment
 * 4. Static `data`       data: { ... }            → route.data
 * 5. Resolved `resolve`  resolve: { x: fn }       → route.data['x']
 * 6. Router state        router.navigate(..., { state: {...} })
 *                        → history.state / getCurrentNavigation().extras.state
 * 7. Matrix params       /list;color=red          → route.paramMap (per-segment)
 * 8. Component input binding: withComponentInputBinding() maps ALL of the above
 *    (params, query, data) straight onto component `input()`s of the same name.
 *
 * NavigationExtras options for router.navigate / routerLink:
 *   queryParams, fragment, queryParamsHandling ('merge' | 'preserve' | ''),
 *   preserveFragment, state, relativeTo, skipLocationChange, replaceUrl,
 *   onSameUrlNavigation ('reload' | 'ignore'), info.
 */
export function navigationExamples(): void {
  const router = inject(Router);

  // Imperative navigation with the full range of extras:
  router.navigate(['/product', 42], {
    queryParams: { ref: 'promo' },
    fragment: 'reviews',
    queryParamsHandling: 'merge',
    preserveFragment: true,
    state: { fromList: true }, // not shown in URL; survives one navigation
    replaceUrl: false,
    skipLocationChange: false,
  });

  // Navigate by URL string:
  router.navigateByUrl('/products(sidebar:help)'); // primary + named outlet
}

/**
 * -----------------------------------------------------------------------------
 * ROUTER-WIDE FEATURES (configured in app.config.ts via provideRouter(routes, ...))
 * -----------------------------------------------------------------------------
 *   withComponentInputBinding()  – bind params/data to component inputs
 *   withViewTransitions()        – animate route changes (View Transitions API)
 *   withInMemoryScrolling({ scrollPositionRestoration: 'enabled',
 *                           anchorScrolling: 'enabled' })
 *   withPreloading(PreloadAllModules) – eagerly preload lazy chunks
 *   withRouterConfig({ onSameUrlNavigation: 'reload',
 *                      paramsInheritanceStrategy: 'always' })
 *   withHashLocation()           – use #/routes instead of HTML5 history
 *   withDebugTracing()           – log every router event (debugging)
 *   withEnabledBlockingInitialNavigation() – SSR-friendly initial nav
 * Docs: https://angular.dev/api/router/provideRouter
 */
