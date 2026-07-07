import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { productResolver } from './core/resolvers/product.resolver';

/**
 * =============================================================================
 * CONCEPT: Routing (the REAL, running route table for this app)
 * =============================================================================
 *
 * The routes below use a focused subset of the Router's features. For an
 * EXHAUSTIVE, commented catalogue of EVERY `Route` option and every way to pass
 * data, see `src/app/reference/routing.reference.ts` (and
 * `router-outlet.reference.ts`). Quick index of what a Route can hold:
 *
 *   MATCHING:      path | matcher | pathMatch:'full'|'prefix' | '**' (wildcard)
 *   TARGET:        component | loadComponent | loadChildren | children | outlet
 *   REDIRECT:      redirectTo (string OR function)
 *   DATA:          data (static) | resolve (computed) | title (string OR fn)
 *   GUARDS:        canActivate | canActivateChild | canDeactivate | canMatch
 *   DI:            providers (route-scoped) | runGuardsAndResolvers
 *
 * WAYS TO PASS DATA: route params (:id), query params (?x=), fragment (#x),
 * static `data`, `resolve`, router `state`, matrix params (;k=v), and
 * `withComponentInputBinding()` which maps them onto component inputs.
 *
 * Used here:
 * - `loadComponent` lazy-loads a single standalone component.
 * - `loadChildren` lazy-loads a whole feature (code-split chunk).
 * - `canActivate` runs the functional `authGuard`.
 * - `resolve` runs `productResolver` before the detail route activates.
 * - `title` sets the document title per route.
 * - `**` wildcard renders the 404 page (must be last).
 */
export const routes: Routes = [
  {
    path: '',
    title: 'Home · Angular Playground',
    loadComponent: () =>
      import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'core-concepts',
    title: 'Core Concepts',
    loadComponent: () =>
      import('./features/core-concepts/core-concepts.component').then(
        (m) => m.CoreConceptsComponent,
      ),
  },
  {
    path: 'directives-pipes',
    title: 'Directives & Pipes',
    loadComponent: () =>
      import('./features/directives-pipes/directives-pipes.component').then(
        (m) => m.DirectivesPipesComponent,
      ),
  },
  {
    path: 'rxjs',
    title: 'RxJS',
    loadComponent: () =>
      import('./features/rxjs-demo/rxjs-demo.component').then(
        (m) => m.RxjsDemoComponent,
      ),
  },
  {
    path: 'forms',
    title: 'Forms',
    loadComponent: () =>
      import('./features/forms-demo/forms-demo.component').then(
        (m) => m.FormsDemoComponent,
      ),
  },
  {
    path: 'products',
    title: 'Products',
    loadComponent: () =>
      import('./features/products/product-list.component').then(
        (m) => m.ProductListComponent,
      ),
  },
  {
    path: 'products/:id',
    title: 'Product detail',
    resolve: { product: productResolver },
    loadComponent: () =>
      import('./features/products/product-detail.component').then(
        (m) => m.ProductDetailComponent,
      ),
  },
  {
    path: 'dashboard',
    title: 'Dashboard',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/dashboard/dashboard.routes').then(
        (m) => m.DASHBOARD_ROUTES,
      ),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found.component').then(
        (m) => m.NotFoundComponent,
      ),
  },
];
