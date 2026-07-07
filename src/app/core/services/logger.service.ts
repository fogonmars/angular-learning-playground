import { Injectable, isDevMode } from '@angular/core';

/**
 * =============================================================================
 * CONCEPT: Injectable service + tree-shakable singleton
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * A plain class marked `@Injectable`. `providedIn: 'root'` registers it as an
 * application-wide SINGLETON in the root injector — and it's TREE-SHAKABLE,
 * meaning if nothing injects it, the bundler drops it from the build.
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Centralized logging. Demonstrates the preferred way to share stateful,
 * reusable logic across the app (vs. duplicating it in components).
 *
 * WHERE IT'S USED
 * ---------------
 * Injected by the logging + cache interceptors via `inject(LoggerService)`.
 *
 * `isDevMode()` → only prints to the console during development builds.
 */
@Injectable({ providedIn: 'root' })
export class LoggerService {
  private readonly logs: string[] = [];

  log(message: string, ...data: unknown[]): void {
    const entry = `[${new Date().toISOString()}] ${message}`;
    this.logs.push(entry);
    if (isDevMode()) {
      // eslint-disable-next-line no-console
      console.log(entry, ...data);
    }
  }

  history(): readonly string[] {
    return this.logs;
  }
}
