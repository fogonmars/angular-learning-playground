import { Pipe, PipeTransform } from '@angular/core';

/**
 * =============================================================================
 * CONCEPT: Custom PURE pipe
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * A pipe transforms a value for DISPLAY inside a template (`{{ value | pipe }}`).
 * A PURE pipe (the default) is MEMOIZED: `transform` only re-runs when its input
 * reference changes — so it's cheap even when the template re-renders often.
 * (An IMPURE pipe runs on every change-detection cycle; use sparingly.)
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Presentation-only formatting without polluting the component with view logic.
 * This one shortens long strings and appends an ellipsis.
 *
 * WHERE IT'S USED
 * ---------------
 * `product-list`, `product-detail`, `directives-pipes` components.
 * Usage: `{{ longText | truncate:80 }}`.
 */
@Pipe({
  // name: the token used in templates: `{{ value | truncate }}`. Required.
  name: 'truncate',

  // standalone: usable via a component's `imports` without an NgModule.
  standalone: true,

  // pure: (default true) memoized — `transform` re-runs ONLY when the input
  //   reference changes. Set `pure: false` to run on every change-detection
  //   cycle (needed for live filtering, but slower — use sparingly).
})
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, limit = 50, trail = '…'): string {
    if (!value) {
      return '';
    }
    return value.length > limit ? value.substring(0, limit).trimEnd() + trail : value;
  }
}
