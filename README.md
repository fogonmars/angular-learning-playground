# 🅰️ Angular Learning Playground

<p align="center">
  <img alt="Angular" src="https://img.shields.io/badge/Angular-18-DD0031?logo=angular&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white">
  <img alt="RxJS" src="https://img.shields.io/badge/RxJS-7-B7178C?logo=reactivex&logoColor=white">
  <img alt="SSR" src="https://img.shields.io/badge/SSR-Express-black?logo=express&logoColor=white">
  <img alt="Tests" src="https://img.shields.io/badge/tests-Jasmine%20%2B%20Playwright-success">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue">
</p>

> A single **Angular 18** application built to **teach**, in one place, every
> concept you actually use in real apps — with heavily-commented code, exhaustive
> [reference cheat-sheets](src/app/reference), and
> **[100 interview questions](INTERVIEW_QUESTIONS.md)**.

A single **Angular 18** application built to **teach**, in one place, the concepts
you actually use in real apps — **Angular core**, **RxJS**, **routing**, **forms**,
**HttpClient + interceptors**, **caching**, a **dev proxy + Express prod proxy**,
**server-side rendering (SSR)**, and a **full testing setup** (unit, component, e2e).

📚 **Study aids:** [Deep-dive reference files](src/app/reference) ·
[100 interview questions & answers](INTERVIEW_QUESTIONS.md)

Everything uses the **modern** Angular style: standalone components, signals, the
new `input()` / `output()` APIs, functional interceptors/guards/resolvers, and the
new `@if` / `@for` control flow.

> This README is a guided tour. Each section explains **what** the concept is,
> **why** it exists, **where** it lives in this repo, and **links to the official
> docs** so you can go deeper.

---

## Table of contents

1. [Quick start](#quick-start)
2. [How the app is wired](#how-the-app-is-wired)
3. [Angular core concepts](#1-angular-core-concepts)
4. [Components, inputs & outputs](#2-components-inputs--outputs)
5. [Signals & change detection](#3-signals--change-detection)
6. [Directives](#4-directives)
7. [Pipes](#5-pipes)
8. [Dependency Injection](#6-dependency-injection)
9. [Routing (lazy, guards, resolvers)](#7-routing)
10. [Forms](#8-forms)
11. [HttpClient & interceptors](#9-httpclient--interceptors)
12. [Caching](#10-caching)
13. [RxJS](#11-rxjs)
14. [Proxy server (dev & prod)](#12-proxy-server)
15. [Server-side rendering (SSR)](#13-server-side-rendering-ssr)
16. [Testing (unit, component, e2e)](#14-testing)
17. [Concept → file map](#concept--file-map)
18. [Project structure](#project-structure)
19. [Official documentation links](#official-documentation-links)

---

## Quick start

```bash
npm install        # first time only

npm start          # dev server + API proxy → http://localhost:4200
```

Other commands:

```bash
# Production build (also prerenders static routes)
npm run build

# Server-side rendered (SSR) app + Express /api proxy → http://localhost:4000
npm run build && npm run serve:ssr:learn-angular

# Tests
npm test              # unit/component (watch mode)
npm run test:ci       # unit/component once, headless + coverage
npm run e2e:install   # one time: download browsers for Playwright
npm run e2e           # end-to-end tests
```

The app fetches demo data from [JSONPlaceholder](https://jsonplaceholder.typicode.com)
through `/api/*`. In dev the Angular proxy forwards it; in prod the Express server
proxies it; during SSR an absolute URL is used.

---

## How the app is wired

- **Bootstrap**: `src/main.ts` (browser) and `src/main.server.ts` (SSR) start the
  root `AppComponent` with providers from `app.config.ts` / `app.config.server.ts`.
- **Shell**: `AppComponent` renders the nav + `<router-outlet/>`.
- **Features**: every page in `src/app/features/*` is a standalone component,
  lazy-loaded by the router.
- **Core**: cross-cutting singletons (services, interceptors, guards, resolvers,
  tokens, models) live in `src/app/core/*`.
- **Shared**: reusable directives, pipes, and presentational components live in
  `src/app/shared/*`.

Docs: [Angular overview](https://angular.dev/overview) ·
[Standalone components](https://angular.dev/guide/components/importing)

---

## 1) Angular core concepts

Angular is a component-based framework: the UI is a tree of **components**, each a
class with an HTML **template**. **Services** hold shared logic and are supplied via
**dependency injection**. **Directives** and **pipes** extend templates.

- 📁 See: `src/app/features/core-concepts/core-concepts.component.ts`
- 📖 Docs: [What is Angular?](https://angular.dev/overview) ·
  [Components](https://angular.dev/guide/components) ·
  [Templates](https://angular.dev/guide/templates)
- 🆕 New control flow used throughout (`@if`, `@for`):
  [Control flow](https://angular.dev/guide/templates/control-flow)

---

## 2) Components, inputs & outputs

Data flows **down** to children via **inputs** and events flow **up** via
**outputs**. This project uses the signal-based `input()` / `output()` functions
(Angular 17.1+), which replace the older `@Input()` / `@Output()` decorators.

```ts
// child-counter.component.ts
readonly value = input.required<number>();   // parent → child
readonly changed = output<number>();          // child → parent
// ...changed.emit(value() + 1)
```

- 📁 See: `src/app/features/core-concepts/child-counter.component.ts`
- 📖 Docs: [Inputs](https://angular.dev/guide/components/inputs) ·
  [Outputs](https://angular.dev/guide/components/outputs) ·
  [Content projection (`ng-content`)](https://angular.dev/guide/components/content-projection)
  (see `shared/components/card/card.component.ts`)

---

## 3) Signals & change detection

**Signals** are Angular's reactivity primitive: a `signal()` holds a value,
`computed()` derives values that auto-update, and `effect()` runs side-effects when
signals change. Reading a signal in a template subscribes the view to it.

```ts
readonly count = signal(0);
readonly doubled = computed(() => count() * 2);
effect(() => console.log(count()), { allowSignalWrites: true });
```

`ChangeDetectionStrategy.OnPush` (used on every component here) tells Angular to
re-check a component only when its inputs change by reference or an event fires —
a key performance pattern that pairs naturally with signals.

- 📁 See: `core-concepts.component.ts`, `core/services/cart-state.service.ts`
- 📖 Docs: [Signals](https://angular.dev/guide/signals) ·
  [Linked/computed signals](https://angular.dev/guide/signals#computed-signals) ·
  [Skipping subtrees (OnPush)](https://angular.dev/best-practices/skipping-subtrees) ·
  [Lifecycle hooks](https://angular.dev/guide/components/lifecycle) ·
  [Queries: `viewChild()`](https://angular.dev/guide/components/queries)

---

## 4) Directives

Directives add behavior to elements.

- **Attribute directive** — changes appearance/behavior of its host element.
  Example `appHighlight` (changes background on hover) in
  `shared/directives/highlight.directive.ts`.
- **Structural directive** — adds/removes DOM (the `*` syntax). Example
  `*appUnless` (inverse of `*ngIf`) in `shared/directives/unless.directive.ts`.

- 📖 Docs: [Directives overview](https://angular.dev/guide/directives) ·
  [Attribute directives](https://angular.dev/guide/directives/attribute-directives) ·
  [Structural directives](https://angular.dev/guide/directives/structural-directives)

---

## 5) Pipes

Pipes transform values for display in templates: `{{ value | pipe:arg }}`. **Pure**
pipes (the default) are memoized and only re-run when their input reference changes.

- 📁 See: `shared/pipes/truncate.pipe.ts`, `shared/pipes/filter-by.pipe.ts`
- 📖 Docs: [Pipes](https://angular.dev/guide/pipes) ·
  [Creating custom pipes](https://angular.dev/guide/pipes/transform-data)

---

## 6) Dependency Injection

DI is how Angular supplies a class its dependencies. Services use
`@Injectable({ providedIn: 'root' })` to become tree-shakable singletons, and are
consumed with `inject()`. For non-class values (config objects), use an
**`InjectionToken`**.

- 📁 See: `core/tokens/app-config.token.ts`, any service in `core/services/*`
- 📖 Docs: [Dependency injection](https://angular.dev/guide/di) ·
  [DI providers](https://angular.dev/guide/di/dependency-injection-providers) ·
  [`inject()` function](https://angular.dev/guide/di/dependency-injection-context)

---

## 7) Routing

Client-side navigation with the Angular Router.

- **Lazy loading** — `loadComponent` (one component) and `loadChildren` (a whole
  feature) code-split into separate JS chunks, loaded on demand.
- **Guards** — `authGuard` (`CanActivateFn`) protects `/dashboard`, redirecting via
  a `UrlTree` when logged out.
- **Resolvers** — `productResolver` (`ResolveFn`) pre-fetches a product before the
  detail route activates.
- **Child routes** — `/dashboard` has nested `overview` / `settings` routes.
- **Input binding** — `withComponentInputBinding()` maps route params to inputs.

- 📁 See: `src/app/app.routes.ts`, `core/guards/auth.guard.ts`,
  `core/resolvers/product.resolver.ts`, `features/dashboard/dashboard.routes.ts`
- 📖 Docs: [Routing overview](https://angular.dev/guide/routing) ·
  [Common routing tasks](https://angular.dev/guide/routing/common-router-tasks) ·
  [Route guards & data resolvers](https://angular.dev/guide/routing/common-router-tasks#preventing-unauthorized-access) ·
  [Lazy loading](https://angular.dev/guide/routing/common-router-tasks#lazy-loading-feature-modules)

---

## 8) Forms

Angular has two form styles; this app shows both:

- **Reactive forms** — the model lives in the component (`FormBuilder`,
  `FormGroup`, validators, a custom validator, nested groups). Best for complex/
  dynamic forms.
- **Template-driven forms** — the model is inferred from the template via
  `[(ngModel)]`. Good for simple forms.

- 📁 See: `src/app/features/forms-demo/forms-demo.component.ts`
- 📖 Docs: [Forms overview](https://angular.dev/guide/forms) ·
  [Reactive forms](https://angular.dev/guide/forms/reactive-forms) ·
  [Template-driven forms](https://angular.dev/guide/forms/template-driven-forms) ·
  [Form validation](https://angular.dev/guide/forms/form-validation)

---

## 9) HttpClient & interceptors

`HttpClient` makes HTTP requests and returns Observables. **Interceptors** are
functions every request/response passes through — perfect for cross-cutting
concerns. This app chains three (order matters): **auth → logging → cache**.

- 📁 See: `core/services/product.service.ts`, `core/interceptors/*`,
  registration in `src/app/app.config.ts`
- 📖 Docs: [HttpClient](https://angular.dev/guide/http) ·
  [Setup / `provideHttpClient`](https://angular.dev/guide/http/setup) ·
  [Interceptors](https://angular.dev/guide/http/interceptors)

---

## 10) Caching

A transparent GET cache with a TTL (time-to-live), implemented as an interceptor +
a store service. Reopen the Products page within 30s and the request is served from
memory (watch the console logs and the "Cache entries" counter).

- 📁 See: `core/interceptors/cache.interceptor.ts`, `core/services/cache.service.ts`
- 📖 Docs: [Interceptors (caching example)](https://angular.dev/guide/http/interceptors#caching-requests) ·
  For offline/asset caching consider [Service Workers](https://angular.dev/ecosystem/service-workers)

---

## 11) RxJS

RxJS models async **streams** of values over time (Observables). Angular uses it in
HttpClient, router events, reactive forms, etc. The `/rxjs` page demonstrates:
`Subject`, `BehaviorSubject`, `map`, `scan`, `startWith`, `debounceTime`,
`distinctUntilChanged`, `switchMap`, `combineLatest`, `interval`, `take`, the
`async` pipe, and `takeUntilDestroyed`.

- 📁 See: `src/app/features/rxjs-demo/rxjs-demo.component.ts`
- 📖 Docs: [RxJS docs](https://rxjs.dev) ·
  [Operators](https://rxjs.dev/guide/operators) ·
  [Angular + RxJS interop (`toSignal`/`toObservable`)](https://angular.dev/ecosystem/rxjs-interop) ·
  [`takeUntilDestroyed`](https://angular.dev/api/core/rxjs-interop/takeUntilDestroyed)

---

## 12) Proxy server

The app always calls the relative path `/api/*`. Who forwards it depends on runtime:

| Runtime | Who proxies `/api` | Config |
| --- | --- | --- |
| **Development** (`ng serve`) | Angular dev-server proxy | `proxy.conf.json` |
| **Production / SSR** (`node server.mjs`) | Express reverse-proxy (`http-proxy-middleware`) | `server.ts` |

Both forward `/api/*` → `https://jsonplaceholder.typicode.com` and strip the `/api`
prefix, so your app code never changes and CORS is avoided. Other options
(documented in `server.ts`): absolute API URL + CORS, nginx/API gateway, or
serverless/edge functions.

- 📖 Docs: [Proxying to a backend (dev)](https://angular.dev/tools/cli/serve#proxying-to-a-backend-server)

---

## 13) Server-side rendering (SSR)

`npm run serve:ssr:learn-angular` runs an **Express** server (`server.ts`) that
renders Angular to HTML on the server, serves prerendered static routes, and
proxies `/api`. `provideClientHydration()` then **hydrates** that HTML on the client
instead of re-rendering it. Because Node's `fetch` needs absolute URLs, the SSR
data fetch uses an absolute API origin injected via `APP_CONFIG` in
`app.config.server.ts` (platform-specific DI).

- 📁 See: `server.ts`, `src/main.server.ts`, `src/app/app.config.server.ts`
- 📖 Docs: [SSR guide](https://angular.dev/guide/ssr) ·
  [Hydration](https://angular.dev/guide/hydration) ·
  [Prerendering (SSG)](https://angular.dev/guide/prerendering)

---

## 14) Testing

Full coverage across the **testing pyramid** (many fast unit tests, some component
tests, a few e2e tests).

**Unit & component tests** — Jasmine + Karma + Angular `TestBed` (`*.spec.ts` next
to the code):

| Spec | Concept |
| --- | --- |
| `cache.service.spec.ts` | TTL/expiry with a mocked clock (`jasmine.clock()`) |
| `auth.service.spec.ts` / `cart-state.service.spec.ts` | testing signals & computed |
| `product.service.spec.ts` | mocking HTTP with `HttpTestingController` |
| `cache.interceptor.spec.ts` | interceptor integrated into real `HttpClient` |
| `truncate.pipe.spec.ts` / `filter-by.pipe.spec.ts` | pure pipes |
| `highlight.directive.spec.ts` | directive via a host component + DOM events |
| `core-concepts.component.spec.ts` | rendered component: click + assert DOM |

**End-to-end tests** — Playwright (`e2e/*.spec.ts`): navigation/routing, the auth
guard redirect, and a products test with network mocking.

```bash
npm test              # unit/component watch mode
npm run test:ci       # once, headless Chrome, coverage → /coverage
npm run e2e:install   # one-time browser download
npm run e2e           # e2e headless   (npm run e2e:ui for UI mode)
```

- 📖 Docs: [Testing overview](https://angular.dev/guide/testing) ·
  [Testing services](https://angular.dev/guide/testing/services) ·
  [Testing components](https://angular.dev/guide/testing/components-basics) ·
  [Testing HTTP requests](https://angular.dev/guide/http/testing) ·
  [Playwright](https://playwright.dev/docs/intro) · [Cypress](https://docs.cypress.io)

---

## Deep-dive reference files (all options for each concept)

The running app uses a focused subset of each API. For an **exhaustive,
commented catalogue of every option/parameter** — e.g. all `Route` properties,
all `router-outlet`/link bindings, every provider recipe, all input/output
variants, all form validators, all HttpClient options, all common RxJS operators
— see the education-only files in [`src/app/reference/`](src/app/reference).
They compile as real TypeScript but are intentionally **not wired into the app**;
read them as cheat-sheets alongside the working code.

| Reference file | Covers |
| --- | --- |
| `reference/routing.reference.ts` | Every `Route` option: matching, redirects (string + function), params, custom `matcher`, all 5 guard kinds, resolvers, route-scoped providers, all 3 lazy-loading flavors, child + named/auxiliary outlets, wildcard, all data-passing methods, `NavigationExtras`, and `provideRouter` features |
| `reference/router-outlet.reference.ts` | Primary/named/auxiliary outlets, outlet lifecycle events, and every `routerLink` / `routerLinkActive` binding |
| `reference/dependency-injection.reference.ts` | `useClass`/`useValue`/`useFactory`/`useExisting`, `multi` providers, `InjectionToken`, all provider scopes, and resolution modifiers (`optional`/`self`/`skipSelf`/`host`) |
| `reference/components.reference.ts` | All `@Component` metadata, 4 input styles + transforms, 3 output styles, `model()` two-way, all query types (`viewChild`/`contentChildren`/…), host bindings, and all 8 lifecycle hooks in order |
| `reference/directives-pipes.reference.ts` | Attribute + structural directives (microsyntax), host directives, pure vs impure pipes, built-in pipe list |
| `reference/forms.reference.ts` | Typed reactive forms, `FormArray`, sync/async/cross-field validators, `updateOn`, and the full control-state API |
| `reference/http.reference.ts` | All verbs, headers/params/context, `observe`/`responseType` modes, progress, and `provideHttpClient` features |
| `reference/rxjs.reference.ts` | Creation, subjects, transform/filter, `switchMap` vs `mergeMap` vs `concatMap` vs `exhaustMap`, combination, error/retry, multicasting, and Angular interop |

---

## Concept → file map

| Concept | File(s) |
| --- | --- |
| Standalone bootstrap & providers | `src/main.ts`, `src/app/app.config.ts` |
| Routing (lazy, `title`, input binding) | `src/app/app.routes.ts` |
| Route guard (`CanActivateFn`) | `core/guards/auth.guard.ts` |
| Route resolver (`ResolveFn`) | `core/resolvers/product.resolver.ts` |
| Lazy feature + child routes | `features/dashboard/*` |
| Signals / computed / effect | `features/core-concepts/core-concepts.component.ts` |
| Lifecycle hooks + `viewChild()` | `features/core-concepts/core-concepts.component.ts` |
| `input()` / `output()` | `features/core-concepts/child-counter.component.ts` |
| Signal state store + RxJS interop | `core/services/cart-state.service.ts` |
| DI + `InjectionToken` | `core/tokens/app-config.token.ts`, `core/services/*` |
| Attribute directive | `shared/directives/highlight.directive.ts` |
| Structural directive | `shared/directives/unless.directive.ts` |
| Custom pipes | `shared/pipes/truncate.pipe.ts`, `filter-by.pipe.ts` |
| Content projection + OnPush | `shared/components/card/card.component.ts` |
| Reactive + template-driven forms | `features/forms-demo/forms-demo.component.ts` |
| HttpClient + `map`/`shareReplay` | `core/services/product.service.ts` |
| Interceptors (auth/logging/cache) | `core/interceptors/*` |
| Caching (TTL store) | `core/services/cache.service.ts` |
| RxJS operators & subjects | `features/rxjs-demo/rxjs-demo.component.ts` |
| Dev proxy | `proxy.conf.json` |
| Prod/SSR proxy + Express server | `server.ts` |
| SSR + hydration + platform DI | `app.config.server.ts`, `main.server.ts` |
| Unit/component tests | `src/**/*.spec.ts` |
| E2E tests | `e2e/*.spec.ts`, `playwright.config.ts` |

---

## Project structure

```
src/app/
├─ app.component.*            # shell: nav, auth toggle, router-outlet
├─ app.config.ts             # browser providers (router, http, interceptors, hydration)
├─ app.config.server.ts      # SSR-specific providers / DI overrides
├─ app.routes.ts             # lazy routes + guard + resolver
├─ core/                     # singletons: services, interceptors, guards, resolvers, tokens, models
├─ shared/                   # reusable directives, pipes, presentational components
└─ features/                 # one folder per lazy-loaded feature
   ├─ home/ · core-concepts/ · directives-pipes/ · rxjs-demo/
   ├─ forms-demo/ · products/ · dashboard/ (child routes) · not-found/
e2e/                          # Playwright end-to-end specs
server.ts                     # Express SSR server + /api proxy
proxy.conf.json               # dev-server proxy
```

> Tip: use the **Log in** button in the top nav to unlock the guarded
> `/dashboard` route.

---

## Official documentation links

**Core**
- [Angular overview](https://angular.dev/overview)
- [Components](https://angular.dev/guide/components) ·
  [Inputs](https://angular.dev/guide/components/inputs) ·
  [Outputs](https://angular.dev/guide/components/outputs) ·
  [Queries](https://angular.dev/guide/components/queries) ·
  [Lifecycle](https://angular.dev/guide/components/lifecycle) ·
  [Content projection](https://angular.dev/guide/components/content-projection)
- [Templates](https://angular.dev/guide/templates) ·
  [Control flow](https://angular.dev/guide/templates/control-flow) ·
  [Two-way binding](https://angular.dev/guide/templates/two-way-binding)
- [Signals](https://angular.dev/guide/signals) ·
  [Skipping subtrees / OnPush](https://angular.dev/best-practices/skipping-subtrees)
- [Directives](https://angular.dev/guide/directives) ·
  [Attribute](https://angular.dev/guide/directives/attribute-directives) ·
  [Structural](https://angular.dev/guide/directives/structural-directives)
- [Pipes](https://angular.dev/guide/pipes)
- [Dependency injection](https://angular.dev/guide/di)

**Routing & forms**
- [Routing](https://angular.dev/guide/routing) ·
  [Common routing tasks](https://angular.dev/guide/routing/common-router-tasks)
- [Forms](https://angular.dev/guide/forms) ·
  [Reactive](https://angular.dev/guide/forms/reactive-forms) ·
  [Template-driven](https://angular.dev/guide/forms/template-driven-forms) ·
  [Validation](https://angular.dev/guide/forms/form-validation)

**HTTP, RxJS, SSR**
- [HttpClient](https://angular.dev/guide/http) ·
  [Interceptors](https://angular.dev/guide/http/interceptors) ·
  [HTTP testing](https://angular.dev/guide/http/testing)
- [RxJS](https://rxjs.dev) ·
  [Operators](https://rxjs.dev/guide/operators) ·
  [RxJS interop](https://angular.dev/ecosystem/rxjs-interop)
- [SSR](https://angular.dev/guide/ssr) ·
  [Hydration](https://angular.dev/guide/hydration) ·
  [Prerendering](https://angular.dev/guide/prerendering)

**Tooling & testing**
- [Angular CLI](https://angular.dev/tools/cli) ·
  [Serve & proxy](https://angular.dev/tools/cli/serve#proxying-to-a-backend-server) ·
  [Build](https://angular.dev/tools/cli/build)
- [Testing](https://angular.dev/guide/testing) ·
  [Playwright](https://playwright.dev) ·
  [Cypress](https://www.cypress.io)
