import {
  Directive,
  effect,
  inject,
  input,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';

/**
 * =============================================================================
 * CONCEPT: Custom STRUCTURAL directive (the `*` syntax)
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * A structural directive ADDS or REMOVES elements from the DOM. The `*` prefix
 * (e.g. `*ngIf`, `*ngFor`) is syntactic sugar: Angular wraps the host element in
 * an `<ng-template>` and hands you a `TemplateRef` you can stamp out (or not).
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Conditional/repeated rendering logic you want to reuse. `*appUnless` is the
 * inverse of `*ngIf`: it renders the template ONLY when the condition is FALSE.
 *
 * WHERE IT'S USED
 * ---------------
 * `directives-pipes.component`: `<p *appUnless="hideSecret">…</p>`.
 *
 * BUILDING BLOCKS
 * ---------------
 *  - `TemplateRef`      → the blueprint of the DOM chunk to render.
 *  - `ViewContainerRef` → where to render it; `createEmbeddedView` / `clear`.
 *  - `input.required()` → the boolean condition (required input).
 *  - `effect()`         → re-evaluates whenever the input signal changes.
 */
@Directive({
  selector: '[appUnless]',
  standalone: true,
})
export class UnlessDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private hasView = false;

  readonly appUnless = input.required<boolean>();

  constructor() {
    effect(() => {
      const condition = this.appUnless();
      if (!condition && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (condition && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }
}
