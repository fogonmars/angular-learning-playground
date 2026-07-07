import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

/**
 * =============================================================================
 * CONCEPT: Parent ↔ Child communication (signal `input()` / `output()`)
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * A "dumb"/presentational child component. Data flows DOWN via inputs; events
 * flow UP via outputs. This is Angular's core unidirectional data-flow model.
 *  - `input()`  → replaces `@Input()`, yields a READONLY signal you read as
 *                 `value()`. `input.required()` makes it mandatory.
 *  - `output()` → replaces `@Output() EventEmitter`; call `.emit(x)` to notify
 *                 the parent.
 *
 * WHAT IT'S USED FOR: reusable child components that don't own their data — the
 * parent controls them and reacts to their events.
 *
 * WHERE IT'S USED: inside `core-concepts.component` as
 * `<app-child-counter [value]="count()" (changed)="count.set($event)">`.
 */
@Component({
  selector: 'app-child-counter',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="counter">
      <span>{{ label() }}: <strong>{{ value() }}</strong></span>
      <button (click)="changed.emit(value() - 1)">−</button>
      <button (click)="changed.emit(value() + 1)">+</button>
    </div>
  `,
  styles: [
    `
      .counter { display: flex; align-items: center; gap: 0.5rem; }
      button { width: 2rem; height: 2rem; border-radius: 6px; cursor: pointer; }
    `,
  ],
})
export class ChildCounterComponent {
  readonly label = input<string>('Count');
  readonly value = input.required<number>();
  readonly changed = output<number>();
}
