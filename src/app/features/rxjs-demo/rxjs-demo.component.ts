import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  BehaviorSubject,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  interval,
  map,
  Observable,
  scan,
  startWith,
  Subject,
  switchMap,
  take,
} from 'rxjs';
import { CardComponent } from '../../shared/components/card/card.component';

/**
 * =============================================================================
 * CONCEPT HUB: RxJS (Reactive Extensions) in Angular
 * =============================================================================
 *
 * WHAT RxJS IS
 * ------------
 * A library for working with ASYNCHRONOUS streams of values over time
 * ("Observables"). Angular uses it everywhere: HttpClient, router events,
 * reactive forms `valueChanges`, `@Output` EventEmitter, etc.
 *
 * WHAT'S DEMONSTRATED HERE (and what each is used for)
 * ---------------------------------------------------
 *  - `Subject`         → a multicast stream you push into (`.next()`); acts as
 *                        an event bus. USED FOR: click events → running total.
 *  - `BehaviorSubject` → a Subject that REMEMBERS its latest value and gives it
 *                        to new subscribers. USED FOR: the A/B number inputs.
 *  - `scan`            → like Array.reduce but over time (accumulator).
 *  - `startWith`       → seed the stream with an initial value so the template
 *                        shows something before the first real emission.
 *  - `debounceTime`    → wait for a pause in emissions. USED FOR: search — don't
 *                        fire on every keystroke.
 *  - `distinctUntilChanged` → ignore consecutive duplicate values.
 *  - `switchMap`       → map to an inner Observable and CANCEL the previous one
 *                        when a new value arrives. USED FOR: search — cancels a
 *                        stale lookup when the user keeps typing. (Compare:
 *                        mergeMap = parallel, concatMap = queue, exhaustMap =
 *                        ignore-while-busy.)
 *  - `combineLatest`   → combine the latest value of MULTIPLE streams. USED FOR:
 *                        live A + B sum.
 *  - `interval` + `take` → a timer stream that auto-completes after N emissions.
 *  - `takeUntilDestroyed` → auto-unsubscribe when the component is destroyed
 *                        (prevents memory leaks; the modern teardown pattern).
 *  - `async` pipe (in the template) → subscribes/unsubscribes for you and shows
 *                        the latest value. USED FOR: rendering every stream here.
 *
 * WHERE USED: the `/rxjs` route.
 */
@Component({
  selector: 'app-rxjs-demo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AsyncPipe, FormsModule, CardComponent],
  template: `
    <h1>RxJS</h1>

    <app-card heading="Subject as an event bus (scan accumulator)">
      <button (click)="clicks$.next(1)">Click me</button>
      <p>Total clicks: <strong>{{ clickCount$ | async }}</strong></p>
    </app-card>

    <app-card heading="Debounced search (switchMap + distinctUntilChanged)">
      <input [ngModel]="term()" (ngModelChange)="onSearch($event)" placeholder="Search…" />
      <p class="hint">Latest resolved query result (300ms debounce):</p>
      <p><strong>{{ searchResult$ | async }}</strong></p>
    </app-card>

    <app-card heading="combineLatest of two streams">
      <label>A <input type="number" [ngModel]="a()" (ngModelChange)="aSubject.next(+$event)" /></label>
      <label>B <input type="number" [ngModel]="b()" (ngModelChange)="bSubject.next(+$event)" /></label>
      <p>A + B = <strong>{{ sum$ | async }}</strong></p>
    </app-card>

    <app-card heading="interval + take (auto-completing timer)">
      <p>Ticks (stops at 5): <strong>{{ ticks$ | async }}</strong></p>
    </app-card>
  `,
  styles: [
    `
      app-card { display: block; margin-bottom: 1rem; }
      .hint { color: #64748b; font-size: 0.9rem; }
      input, button { padding: 0.4rem 0.7rem; border-radius: 6px; border: 1px solid #cbd5e1; }
      label { margin-right: 1rem; }
    `,
  ],
})
export class RxjsDemoComponent {
  private readonly destroyRef = inject(DestroyRef);

  // CONCEPT: Subject multicasts values to many subscribers.
  readonly clicks$ = new Subject<number>();
  readonly clickCount$ = this.clicks$.pipe(
    scan((total, n) => total + n, 0),
    startWith(0),
  );

  // CONCEPT: BehaviorSubject holds a current value and emits it to new subscribers.
  readonly aSubject = new BehaviorSubject<number>(2);
  readonly bSubject = new BehaviorSubject<number>(3);
  readonly a = signal(2);
  readonly b = signal(3);
  readonly sum$ = combineLatest([this.aSubject, this.bSubject]).pipe(
    map(([a, b]) => a + b),
  );

  // CONCEPT: debounce + distinct + switchMap search pipeline.
  private readonly searchTerm$ = new Subject<string>();
  readonly term = signal('');
  readonly searchResult$: Observable<string> = this.searchTerm$.pipe(
    debounceTime(300),
    distinctUntilChanged(),
    switchMap((term) => this.fakeSearch(term)),
    startWith('(type to search)'),
  );

  // CONCEPT: cold Observable that completes on its own.
  readonly ticks$ = interval(1000).pipe(
    take(5),
    map((n) => n + 1),
    startWith(0),
  );

  constructor() {
    // Keep signals in sync for [ngModel] display; auto-unsubscribes on destroy.
    this.aSubject
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => this.a.set(v));
    this.bSubject
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => this.b.set(v));
  }

  onSearch(term: string): void {
    this.term.set(term);
    this.searchTerm$.next(term);
  }

  /** Simulates an async lookup returning after a short delay. */
  private fakeSearch(term: string): Observable<string> {
    const trimmed = term.trim();
    return interval(200).pipe(
      take(1),
      map(() =>
        trimmed ? `Results for "${trimmed}"` : '(type to search)',
      ),
    );
  }
}
