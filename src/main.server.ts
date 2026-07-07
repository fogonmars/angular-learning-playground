import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { config } from './app/app.config.server';

/**
 * CONCEPT: SSR bootstrap entry point.
 *
 * WHAT: `server.ts` imports this default export and calls it once per request to
 * render the app to an HTML string. It bootstraps the SAME root `AppComponent`
 * but with the SERVER `config` (see app.config.server.ts).
 *
 * WHERE USED: referenced by `angular.json` (build.options.server) and imported
 * by `server.ts` as `bootstrap`. The `BootstrapContext` carries per-request SSR
 * state needed for hydration.
 */
const bootstrap = (context: BootstrapContext) =>
  bootstrapApplication(AppComponent, config, context);

export default bootstrap;
