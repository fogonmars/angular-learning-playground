import {
  Directive,
  ElementRef,
  HostBinding,
  HostListener,
  inject,
  input,
} from '@angular/core';

/**
 * =============================================================================
 * CONCEPT: Custom ATTRIBUTE directive (with host bindings & listeners)
 * =============================================================================
 *
 * WHAT IT IS
 * ----------
 * A directive attaches BEHAVIOR to an existing element WITHOUT its own template
 * (unlike a component). An ATTRIBUTE directive changes appearance/behavior of
 * the host element it's placed on. (Built-in examples: ngClass, ngStyle.)
 *
 * WHAT IT'S USED FOR
 * ------------------
 * Reusable DOM behavior — highlighting, tooltips, autofocus, drag handles, etc.
 * This one changes the host's background color on mouse enter/leave.
 *
 * WHERE IT'S USED
 * ---------------
 * `directives-pipes.component` and `home.component` (the login-required alert).
 * Usage: `<p appHighlight="#d3f9d8">hover me</p>` or `[appHighlight]="colorVar"`.
 *
 * BUILDING BLOCKS
 * ---------------
 *  - `input()`        → signal-based directive input (the highlight color).
 *  - `@HostBinding`   → declaratively bind a property/style on the HOST element.
 *  - `@HostListener`  → subscribe to events (mouseenter/mouseleave) on the host.
 *  - `inject(ElementRef)` → reference to the host DOM node to style it.
 */
@Directive({
  // selector: how the directive attaches. `[appHighlight]` = attribute selector,
  //   so it applies to any element with `appHighlight`. Can also be a class
  //   `.foo`, or combined `input[type=text]`. (Directives can't use element
  //   selectors the way components do — they have no template.)
  selector: '[appHighlight]',

  // standalone: usable without an NgModule (import it into a component's imports).
  standalone: true,

  // OTHER @Directive options:
  //   providers → DI scoped to this directive
  //   host → declare host bindings/listeners here instead of decorators
  //   exportAs → expose the instance to templates as #ref="appHighlight"
  //   hostDirectives → compose other directives onto the host
  //   inputs / outputs → array-form declaration (alternative to input()/output())
})
export class HighlightDirective {
  private readonly el = inject(ElementRef<HTMLElement>);

  /** The highlight color, defaults to a soft yellow. */
  readonly appHighlight = input<string>('#fff3bf');

  @HostBinding('style.transition') transition = 'background-color 150ms ease';

  @HostListener('mouseenter')
  onEnter(): void {
    this.el.nativeElement.style.backgroundColor = this.appHighlight();
  }

  @HostListener('mouseleave')
  onLeave(): void {
    this.el.nativeElement.style.backgroundColor = '';
  }
}
