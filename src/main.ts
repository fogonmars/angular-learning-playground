import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';

/**
 * CONCEPT: Browser bootstrap entry point (standalone APIs — no NgModule).
 *
 * WHAT: `bootstrapApplication` starts the Angular app in the browser using the
 * root standalone `AppComponent` and the browser `appConfig` (providers for
 * router, HttpClient, interceptors, hydration, etc.).
 *
 * WHERE USED: declared as `build.options.browser` in `angular.json`; this is the
 * first code that runs in the user's browser. During SSR the equivalent is
 * `main.server.ts`.
 */
bootstrapApplication(AppComponent, appConfig).catch((err) =>
  console.error(err),
);
