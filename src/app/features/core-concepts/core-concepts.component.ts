import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CardComponent } from '../../shared/components/card/card.component';
import { ChildCounterComponent } from './child-counter.component';

/**
 * =============================================================================
 * CONCEPT HUB: the fundamentals of an Angular component
 * =============================================================================
 *
 * This one screen demonstrates, together:
 *
 *  - SIGNALS (`signal()`): reactive state. Reading `count()` in a template
 *    subscribes the view to it; calling `count.set()/update()` re-renders.
 *      → USED FOR: local component state (the modern replacement for plain
 *        fields + manual change detection).
 *
 *  - COMPUTED (`computed()`): derived state that auto-updates and is memoized.
 *      → USED FOR: values calculated from other signals (doubled, parity).
 *
 *  - EFFECT (`effect()`): runs a side-effect whenever the signals it reads
 *    change. → USED FOR: logging, syncing to storage, imperative DOM work.
 *
 *  - LIFECYCLE HOOKS (`ngOnInit` / `ngAfterViewInit` / `ngOnDestroy`): code that
 *    runs at defined moments — init, after the view/children exist, teardown.
 *      → USED FOR: setup, DOM access, and cleanup respectively.
 *
 *  - `viewChild()`: a signal query for a child element/component in THIS view.
 *      → USED FOR: reading/calling a template element or child component.
 *
 *  - TWO-WAY BINDING `[(ngModel)]`: keeps an input and a field in sync.
 *
 *  - PARENT ↔ CHILD via `<app-child-counter>` (see child-counter.component.ts):
 *    `[value]` passes data down; `(changed)` sends events up.
 *
 * WHERE USED: the `/core-concepts` route.
 */
@Component({
  selector: 'app-core-concepts',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, CardComponent, ChildCounterComponent],
  template: `
    <h1>Core Concepts</h1>

    <app-card heading="Signals & computed">
      <p>
        <code>count</code> is a signal. <code>doubled</code> is a
        <code>computed()</code> that recalculates automatically.
      </p>
      <div class="row">
        <button (click)="increment()">count = {{ count() }}</button>
        <span>doubled = <strong>{{ doubled() }}</strong></span>
        <span>parity = <strong>{{ parity() }}</strong></span>
      </div>
    </app-card>

    <app-card heading="@Input() / @Output() (child component)">
      <app-child-counter
        label="Child value"
        [value]="count()"
        (changed)="count.set($event)"
      />
      <p class="hint">The child emits changes back to this parent.</p>
    </app-card>

    <app-card heading="Two-way binding with ngModel">
      <input [(ngModel)]="name" placeholder="Type your name" />
      <p>Hello, <strong>{{ name() || 'stranger' }}</strong>!</p>
    </app-card>

    <app-card heading="ViewChild + lifecycle hooks">
      <p #banner class="banner">This paragraph is queried via viewChild().</p>
      <p class="hint">Lifecycle log:</p>
      <ul class="log">
        @for (entry of lifecycleLog(); track $index) {
          <li>{{ entry }}</li>
        }
      </ul>
    </app-card>
  `,
  styles: [
    `
      app-card { display: block; margin-bottom: 1rem; }
      .row { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
      .banner { padding: 0.5rem; background: #eef2ff; border-radius: 6px; }
      .hint { color: #64748b; font-size: 0.9rem; }
      .log { font-family: monospace; font-size: 0.85rem; }
      button, input { padding: 0.4rem 0.7rem; border-radius: 6px; border: 1px solid #cbd5e1; }
    `,
  ],
})
export class CoreConceptsComponent implements OnInit, AfterViewInit, OnDestroy {
  readonly count = signal(0);
  readonly name = signal('');

  /** Derived signals. */
  readonly doubled = computed(() => this.count() * 2);
  readonly parity = computed(() => (this.count() % 2 === 0 ? 'even' : 'odd'));

  /** CONCEPT: viewChild() as a signal query. */
  private readonly banner = viewChild<ElementRef<HTMLParagraphElement>>('banner');

  readonly lifecycleLog = signal<string[]>([]);

  constructor() {
    // CONCEPT: effect() runs whenever the signals it reads change.
    // By default, writing to a signal inside an effect is disallowed (it can
    // cause feedback loops). Here we intentionally log into another signal, so
    // we opt in with `allowSignalWrites: true`.
    effect(
      () => {
        this.append(`effect: count changed to ${this.count()}`);
      },
      { allowSignalWrites: true },
    );
  }

  ngOnInit(): void {
    this.append('ngOnInit');
  }

  ngAfterViewInit(): void {
    const el = this.banner()?.nativeElement;
    this.append(`ngAfterViewInit — banner found: ${!!el}`);
  }

  ngOnDestroy(): void {
    this.append('ngOnDestroy');
  }

  increment(): void {
    this.count.update((c) => c + 1);
  }

  private append(message: string): void {
    this.lifecycleLog.update((log) => [...log, message]);
  }
}
