/**
 * =============================================================================
 * REFERENCE (education-only): Directives & Pipes — every kind & option
 * =============================================================================
 *
 * Docs: https://angular.dev/guide/directives
 *       https://angular.dev/guide/directives/attribute-directives
 *       https://angular.dev/guide/directives/structural-directives
 *       https://angular.dev/guide/pipes
 */
import {
  Directive,
  ElementRef,
  HostBinding,
  HostListener,
  inject,
  input,
  Pipe,
  PipeTransform,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';

// -----------------------------------------------------------------------------
// 1) ATTRIBUTE DIRECTIVE — host bindings/listeners, inputs, exportAs.
// -----------------------------------------------------------------------------
@Directive({
  selector: '[appAttrRef]',
  standalone: true,
  exportAs: 'appAttrRef', // usable as #ref="appAttrRef" in templates
  host: {
    '[class.is-active]': 'active()',
    '[style.cursor]': '"pointer"',
    '(mouseenter)': 'onEnter()',
    '(mouseleave)': 'onLeave()',
  },
})
export class AttributeDirectiveReference {
  private readonly el = inject(ElementRef<HTMLElement>);
  readonly appAttrRef = input<string>('');       // input named after the selector
  readonly active = input<boolean>(false);

  // Decorator style also works (equivalent to the `host` object above):
  @HostBinding('attr.data-ref') get ref() {
    return this.appAttrRef();
  }
  @HostListener('click', ['$event']) onClick(_e: MouseEvent): void {}

  onEnter(): void {
    this.el.nativeElement.style.opacity = '0.7';
  }
  onLeave(): void {
    this.el.nativeElement.style.opacity = '1';
  }
}

// -----------------------------------------------------------------------------
// 2) STRUCTURAL DIRECTIVE — with the "microsyntax" + template type-guard.
//    Usage: *appRepeat="3" or the desugared <ng-template appRepeat [appRepeat]="3">
// -----------------------------------------------------------------------------
@Directive({ selector: '[appRepeat]', standalone: true })
export class StructuralDirectiveReference {
  private readonly tpl = inject(TemplateRef<{ $implicit: number; index: number }>);
  private readonly vcr = inject(ViewContainerRef);

  readonly appRepeat = input.required<number>();

  ngOnChanges(): void {
    this.vcr.clear();
    for (let i = 0; i < this.appRepeat(); i++) {
      // Provide template context vars ($implicit = default `let-x`).
      this.vcr.createEmbeddedView(this.tpl, { $implicit: i * 10, index: i });
    }
  }
}

// -----------------------------------------------------------------------------
// 3) HOST DIRECTIVES — compose behavior onto a component/directive WITHOUT
//    inheritance (Angular 15.1+). Attach directives via metadata:
//      @Component({ hostDirectives: [{ directive: AttributeDirectiveReference,
//                     inputs: ['appAttrRef'], outputs: [] }] })
// -----------------------------------------------------------------------------

// -----------------------------------------------------------------------------
// 4) PURE PIPE (default) vs IMPURE PIPE.
// -----------------------------------------------------------------------------
@Pipe({ name: 'pureRef', standalone: true /* pure: true is the default */ })
export class PurePipeReference implements PipeTransform {
  // Runs only when the input reference changes. Supports multiple args.
  transform(value: string, prefix = '', suffix = ''): string {
    return `${prefix}${value}${suffix}`;
  }
}

@Pipe({ name: 'impureRef', standalone: true, pure: false })
export class ImpurePipeReference implements PipeTransform {
  // Runs on EVERY change-detection cycle — use rarely (e.g. live filtering).
  transform<T>(items: T[] | null): T[] {
    return items ?? [];
  }
}

/**
 * BUILT-IN PIPES worth knowing (from @angular/common):
 *   Text:    UpperCasePipe, LowerCasePipe, TitleCasePipe, SlicePipe, JsonPipe
 *   Numbers: DecimalPipe (number), PercentPipe, CurrencyPipe
 *   Dates:   DatePipe
 *   Async:   AsyncPipe (auto subscribe/unsubscribe to Observable/Promise)
 *   i18n:    I18nPluralPipe, I18nSelectPipe, KeyValuePipe
 * Docs: https://angular.dev/guide/pipes
 */
