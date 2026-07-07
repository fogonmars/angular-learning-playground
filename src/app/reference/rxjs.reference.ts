/**
 * =============================================================================
 * REFERENCE (education-only): RxJS — creation, transformation, combination,
 * filtering, error-handling, multicasting & Angular interop.
 * =============================================================================
 *
 * Docs: https://rxjs.dev  ·  https://rxjs.dev/guide/operators
 *       https://angular.dev/ecosystem/rxjs-interop
 */
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  concatMap,
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  exhaustMap,
  filter,
  forkJoin,
  from,
  interval,
  map,
  merge,
  mergeMap,
  Observable,
  of,
  ReplaySubject,
  retry,
  shareReplay,
  Subject,
  switchMap,
  take,
  takeUntil,
  tap,
  throwError,
  timer,
  withLatestFrom,
  zip,
} from 'rxjs';

export class RxjsReference {
  // ---------------------------------------------------------------------------
  // CREATION — make Observables from various sources.
  // ---------------------------------------------------------------------------
  creation(): void {
    void of(1, 2, 3);                 // emit fixed values, then complete
    void from([1, 2, 3]);             // from array/iterable/Promise
    void interval(1000);              // 0,1,2,... every second (never completes)
    void timer(500, 1000);            // after 500ms, then every 1000ms
    void EMPTY;                       // completes immediately, no values
    void throwError(() => new Error('x')); // errors immediately
    void new Observable<number>((sub) => { sub.next(1); sub.complete(); });
  }

  // ---------------------------------------------------------------------------
  // SUBJECTS — Observables you can also push into (multicast).
  //   Subject         → no initial value; late subscribers miss past values.
  //   BehaviorSubject → holds "current" value; emits it to new subscribers.
  //   ReplaySubject   → replays the last N values to new subscribers.
  // ---------------------------------------------------------------------------
  subjects(): void {
    const s = new Subject<number>(); s.next(1);
    const b = new BehaviorSubject<number>(0); void b.value;
    const r = new ReplaySubject<number>(2); r.next(1); r.next(2);
  }

  // ---------------------------------------------------------------------------
  // TRANSFORM & FILTER.
  // ---------------------------------------------------------------------------
  transform(src$: Observable<number>): Observable<number> {
    return src$.pipe(
      map((x) => x * 2),
      filter((x) => x > 2),
      distinctUntilChanged(),
      debounceTime(200),
      tap((x) => console.log('side effect', x)),
      take(5),
    );
  }

  // ---------------------------------------------------------------------------
  // HIGHER-ORDER MAPPING — the crucial "flattening" operators & when to use each.
  //   switchMap → cancel previous inner (search/autocomplete, latest-wins)
  //   mergeMap  → run inners in PARALLEL (independent requests)
  //   concatMap → QUEUE inners in order (preserve sequence, e.g. writes)
  //   exhaustMap→ IGNORE new while an inner is running (prevent double-submit)
  // ---------------------------------------------------------------------------
  flattening(trigger$: Observable<string>): void {
    const inner = (q: string) => of(`result:${q}`);
    void trigger$.pipe(switchMap(inner));
    void trigger$.pipe(mergeMap(inner));
    void trigger$.pipe(concatMap(inner));
    void trigger$.pipe(exhaustMap(inner));
  }

  // ---------------------------------------------------------------------------
  // COMBINATION.
  //   combineLatest → latest of each, emits when ANY emits
  //   forkJoin      → waits for ALL to COMPLETE, emits last of each (like Promise.all)
  //   zip           → pair by index
  //   merge         → interleave emissions
  //   withLatestFrom→ sample other streams when the source emits
  // ---------------------------------------------------------------------------
  combine(a$: Observable<number>, b$: Observable<number>): void {
    void combineLatest([a$, b$]);
    void forkJoin([a$, b$]);
    void zip(a$, b$);
    void merge(a$, b$);
    void a$.pipe(withLatestFrom(b$));
  }

  // ---------------------------------------------------------------------------
  // ERROR HANDLING & RETRY.
  // ---------------------------------------------------------------------------
  errors(src$: Observable<number>): Observable<number> {
    return src$.pipe(
      retry({ count: 2, delay: 500 }),
      catchError((err) => {
        console.error(err);
        return of(-1); // recover with a fallback value (or return EMPTY / rethrow)
      }),
    );
  }

  // ---------------------------------------------------------------------------
  // MULTICASTING & TEARDOWN.
  //   shareReplay → share one execution + replay last value to new subscribers
  //   takeUntil   → complete when a "notifier" emits (manual unsubscribe pattern)
  // ---------------------------------------------------------------------------
  multicast(src$: Observable<number>, destroy$: Subject<void>): Observable<number> {
    return src$.pipe(
      shareReplay({ bufferSize: 1, refCount: true }),
      takeUntil(destroy$),
    );
  }
}

/**
 * ANGULAR RXJS INTEROP (@angular/core/rxjs-interop):
 *   toSignal(obs$, { initialValue })   – consume an Observable as a signal
 *   toObservable(sig)                  – turn a signal into an Observable
 *   takeUntilDestroyed(destroyRef)     – auto-unsubscribe on component destroy
 *   outputFromObservable / outputToObservable – bridge component outputs
 * Template: the `async` pipe subscribes/unsubscribes automatically.
 */
