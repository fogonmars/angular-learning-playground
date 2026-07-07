import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * =============================================================================
 * CONCEPT: Content projection (`<ng-content>`) + OnPush change detection
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * Content projection lets a component render markup that the PARENT supplies
 * between its tags — Angular's version of "slots" / `props.children`.
 * `<ng-content>` is the default slot; `<ng-content select="[attr]">` is a NAMED
 * slot that captures only matching projected content.
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Building reusable "wrapper" / presentational components (cards, modals,
 * panels) whose inner content varies per usage while the chrome stays the same.
 *
 * WHERE IT'S USED
 * ---------------
 * Almost every feature page wraps sections in `<app-card heading="…">`, and
 * passes header actions into the named `[card-actions]` slot.
 *
 * PLUS: `ChangeDetectionStrategy.OnPush` — Angular only re-checks this component
 * when its `@Input()`s change by REFERENCE (or an event fires inside it),
 * instead of on every tick. A key performance pattern; used across the app.
 */
@Component({
  // selector: element name used in templates → <app-card>.
  selector: 'app-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // template: INLINE HTML (backtick string). Alternative: `templateUrl: './x.html'`.
  //   Note `<ng-content>` for content projection (default + named `select=`).
  template: `
    <section class="card">
      <header class="card__header">
        <h3>{{ heading() }}</h3>
        <!-- Named projection slot for optional header actions -->
        <ng-content select="[card-actions]"></ng-content>
      </header>
      <!-- Default projection slot -->
      <div class="card__body">
        <ng-content></ng-content>
      </div>
    </section>
  `,
  // styles: INLINE, component-scoped CSS (array of strings). Alternatives:
  //   `styleUrl: './x.scss'` or `styleUrls: ['a.scss','b.scss']`.
  //   Scoping is controlled by `encapsulation` (Emulated by default).
  styles: [
    `
      .card {
        border: 1px solid #e2e8f0;
        border-radius: 12px;
        background: #fff;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
        overflow: hidden;
      }
      .card__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.75rem 1rem;
        border-bottom: 1px solid #edf2f7;
        background: #f8fafc;
      }
      .card__header h3 {
        margin: 0;
        font-size: 1rem;
      }
      .card__body {
        padding: 1rem;
      }
    `,
  ],
})
export class CardComponent {
  readonly heading = input<string>('');
}
