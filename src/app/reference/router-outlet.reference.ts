/**
 * =============================================================================
 * REFERENCE (education-only): <router-outlet> — every option & related directive
 * =============================================================================
 *
 * WHERE ROUTER-OUTLETS LIVE
 * -------------------------
 * A `<router-outlet>` is the placeholder in a template where the Router renders
 * the component matched by the current URL. In THIS app the primary one is in
 * `app.component.html`, and the dashboard shell has a nested one for its child
 * routes. You can have:
 *   - ONE primary outlet per level (nesting = child routes).
 *   - MANY NAMED (auxiliary) outlets at the same level, driven by the URL syntax
 *     `/path(name:route)`.
 *
 * Docs: https://angular.dev/api/router/RouterOutlet
 *       https://angular.dev/api/router/RouterLink
 */
import { Component } from '@angular/core';
import {
  ChildrenOutletContexts,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  // NOTE: template kept as a documented reference of every outlet/link option.
  template: `
    <!-- 1) PRIMARY OUTLET (unnamed). Renders the matched primary route. -->
    <router-outlet />

    <!-- 2) OUTLET LIFECYCLE EVENTS — react when a routed component is
         created/destroyed/activated/attached (RouterOutlet reuse strategy). -->
    <router-outlet
      (activate)="onActivate($event)"
      (deactivate)="onDeactivate($event)"
      (attach)="onAttach($event)"
      (detach)="onDetach($event)"
    />

    <!-- 3) NAMED (AUXILIARY) OUTLET — pairs with a route that has
         `outlet: 'sidebar'`. Multiple named outlets can coexist. -->
    <router-outlet name="sidebar" />

    <!-- 4) ROUTER LINKS — every common binding. -->
    <!-- Simple string path -->
    <a routerLink="/products">Products</a>

    <!-- Array form with params + segments -->
    <a [routerLink]="['/product', 42]">Product 42</a>

    <!-- Query params, fragment, and how existing query params are handled -->
    <a
      [routerLink]="['/list']"
      [queryParams]="{ page: 2, sort: 'asc' }"
      [fragment]="'reviews'"
      queryParamsHandling="merge"
      [preserveFragment]="true"
      [state]="{ fromNav: true }"
    >Filtered list</a>

    <!-- Relative navigation (no leading slash) resolves against current route -->
    <a routerLink="../sibling">Sibling</a>

    <!-- Target a NAMED outlet from a link -->
    <a [routerLink]="[{ outlets: { sidebar: ['help'] } }]">Open help panel</a>

    <!-- Close a named outlet by routing it to null -->
    <a [routerLink]="[{ outlets: { sidebar: null } }]">Close help panel</a>

    <!-- 5) ACTIVE-LINK STYLING — add classes when the link is active. -->
    <a
      routerLink="/dashboard"
      routerLinkActive="active-class"
      [routerLinkActiveOptions]="{ exact: true }"
      ariaCurrentWhenActive="page"
    >Dashboard</a>
  `,
})
export class RouterOutletReference {
  onActivate(_component: unknown): void {}
  onDeactivate(_component: unknown): void {}
  onAttach(_component: unknown): void {}
  onDetach(_component: unknown): void {}
}

/**
 * ADVANCED: route-reuse / animations often read the outlet's activated context
 * via `ChildrenOutletContexts` to drive route-transition animations.
 * (Imported above to show where it comes from.)
 */
export type OutletContextsRef = ChildrenOutletContexts;
