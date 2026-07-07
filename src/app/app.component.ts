import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { CartStateService } from './core/services/cart-state.service';

/**
 * CONCEPT: the ROOT component / app shell.
 * WHAT: hosts the top-level `<router-outlet />` where routed pages render, plus
 * persistent chrome (nav, auth toggle, cart badge, footer).
 * USES: `routerLink`/`routerLinkActive` for navigation, and injects the shared
 * signal stores (`AuthService`, `CartStateService`) so the nav reflects global
 * state reactively. WHERE USED: bootstrapped by main.ts / main.server.ts.
 */
@Component({
  // selector: the CSS selector Angular matches to instantiate this component.
  //   Forms: element 'app-root' | attribute '[app-root]' | class '.app-root'.
  //   The root component's selector must exist in index.html (<app-root>).
  selector: 'app-root',

  // standalone: true → no NgModule needed; the component declares its own
  //   dependencies via `imports`. (Default is true in Angular 19+.)
  standalone: true,

  // changeDetection: when Angular re-checks this component.
  //   OnPush → only when an @Input reference changes, an event fires inside it,
  //   an async pipe emits, or a signal it reads changes (fast, recommended).
  //   Other option: ChangeDetectionStrategy.Default (checks on every tick).
  changeDetection: ChangeDetectionStrategy.OnPush,

  // imports: dependencies available to THIS component's template (other
  //   standalone components, directives, pipes, or NgModules like FormsModule).
  //   Only valid on standalone components.
  imports: [RouterOutlet, RouterLink, RouterLinkActive],

  // template vs templateUrl: inline HTML string vs an external .html file
  //   (use one). Here the markup lives in app.component.html.
  templateUrl: './app.component.html',

  // styles vs styleUrl/styleUrls: inline CSS vs external file(s) (use one).
  //   Styles are scoped to this component by default (see `encapsulation`).
  styleUrl: './app.component.scss',

  // OTHER @Component options you can add:
  //   providers / viewProviders → DI scoped to this component (new instances)
  //   encapsulation → ViewEncapsulation.Emulated (default) | None | ShadowDom
  //   host → static/bound host attributes, classes & event listeners
  //   animations → Angular animation triggers
  //   exportAs → name to reference the instance from a template (#ref="name")
  //   host, hostDirectives → compose behavior from other directives
  //   schemas → e.g. CUSTOM_ELEMENTS_SCHEMA to allow custom elements
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartStateService);
  readonly title = 'Angular Learning Playground';

  toggleAuth(): void {
    if (this.auth.isLoggedIn()) {
      this.auth.logout();
    } else {
      this.auth.login();
    }
  }
}
