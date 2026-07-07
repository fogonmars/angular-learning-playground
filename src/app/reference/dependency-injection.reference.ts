/**
 * =============================================================================
 * REFERENCE (education-only): Dependency Injection — every provider & modifier
 * =============================================================================
 *
 * DI supplies a class the objects it depends on. You register "providers" that
 * tell Angular HOW to create a value for a given token, then consume them with
 * `inject()` or constructor params.
 *
 * Docs: https://angular.dev/guide/di
 *       https://angular.dev/guide/di/dependency-injection-providers
 */
import {
  ApplicationConfig,
  Host,
  Inject,
  inject,
  Injectable,
  InjectionToken,
  Optional,
  Self,
  SkipSelf,
  Provider,
} from '@angular/core';

// -----------------------------------------------------------------------------
// TOKENS — what you inject BY.
// -----------------------------------------------------------------------------

// A class is its own token.
@Injectable({ providedIn: 'root' })
export class ApiService {
  baseUrl = '/api';
}

// InjectionToken for non-class values, with an optional default factory.
export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => '/api',
});
export const RETRY_COUNT = new InjectionToken<number>('RETRY_COUNT');

// A multi-provider token collects MANY values into an array.
export const VALIDATORS = new InjectionToken<Array<() => boolean>>('VALIDATORS');

// -----------------------------------------------------------------------------
// THE FOUR PROVIDER RECIPES (how a token's value is produced).
// -----------------------------------------------------------------------------
class BetterApiService extends ApiService {}

export const PROVIDER_EXAMPLES: Provider[] = [
  // 1) useClass — instantiate a class (optionally swap the implementation).
  { provide: ApiService, useClass: BetterApiService },

  // 2) useValue — provide a ready-made constant/object.
  { provide: API_URL, useValue: 'https://example.com/api' },
  { provide: RETRY_COUNT, useValue: 3 },

  // 3) useFactory — compute the value, optionally from other injectables.
  {
    provide: 'API_WITH_RETRY',
    useFactory: (url: string, retries: number) => ({ url, retries }),
    deps: [API_URL, RETRY_COUNT], // injected into the factory in order
  },

  // 4) useExisting — alias one token to another (share a single instance).
  { provide: BetterApiService, useExisting: ApiService },

  // MULTI providers — many contributions under one token (→ injected as array).
  { provide: VALIDATORS, useValue: () => true, multi: true },
  { provide: VALIDATORS, useValue: () => false, multi: true },
];

/**
 * WHERE providers can be registered (scope, narrow → wide):
 *  - `@Injectable({ providedIn: 'root' })`  → app-wide singleton, tree-shakable.
 *  - `providedIn: 'platform'`               → shared across multiple apps.
 *  - `providedIn: 'any'`                    → one instance per lazy injector.
 *  - Route `providers: [...]`               → scoped to a route subtree.
 *  - Component `providers: [...]`           → new instance per component.
 *  - Component `viewProviders: [...]`       → visible to the view, not projected content.
 *  - ApplicationConfig `providers` (below)  → app root (standalone bootstrap).
 */
export const diAppConfig: ApplicationConfig = {
  providers: [ApiService, { provide: API_URL, useValue: '/api' }],
};

// -----------------------------------------------------------------------------
// RESOLUTION MODIFIERS — control HOW/ WHERE Angular looks up a dependency.
// Available both as `inject()` options and as constructor decorators.
// -----------------------------------------------------------------------------
@Injectable()
export class ResolutionModifiersDemo {
  // inject() with options:
  private readonly maybe = inject(RETRY_COUNT, { optional: true }); // → number | null
  private readonly ownOnly = inject(ApiService, { self: true, optional: true });
  private readonly fromParent = inject(ApiService, { skipSelf: true, optional: true });
  private readonly untilHost = inject(ApiService, { host: true, optional: true });

  read(): unknown {
    return [this.maybe, this.ownOnly, this.fromParent, this.untilHost];
  }
}

/** The classic decorator equivalents (constructor injection). */
@Injectable()
export class DecoratorModifiersDemo {
  constructor(
    @Optional() @Inject(RETRY_COUNT) public retry: number | null,
    @Self() @Optional() public selfApi: ApiService | null,
    @SkipSelf() @Optional() public parentApi: ApiService | null,
    @Host() @Optional() public hostApi: ApiService | null,
  ) {}
}
