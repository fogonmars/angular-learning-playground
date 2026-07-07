/**
 * =============================================================================
 * REFERENCE (education-only): Components — every metadata option, I/O, query & hook
 * =============================================================================
 *
 * Docs: https://angular.dev/guide/components
 *       https://angular.dev/guide/components/inputs
 *       https://angular.dev/guide/components/outputs
 *       https://angular.dev/guide/components/queries
 *       https://angular.dev/guide/components/lifecycle
 */
import {
  AfterContentChecked,
  AfterContentInit,
  AfterViewChecked,
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  contentChildren,
  DoCheck,
  ElementRef,
  EventEmitter,
  Input,
  input,
  model,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  output,
  SimpleChanges,
  ViewEncapsulation,
  viewChild,
  viewChildren,
} from '@angular/core';
import { outputFromObservable, outputToObservable } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-io-reference',
  standalone: true,
  // --- All the @Component metadata options you commonly set: ---
  template: `<ng-content /><p #para>view child target</p>`,
  // templateUrl: './x.html',           // (alternative to inline template)
  styles: [`p { color: rebeccapurple; }`],
  // styleUrl / styleUrls: './x.scss',  // (alternative to inline styles)
  changeDetection: ChangeDetectionStrategy.OnPush, // vs Default
  encapsulation: ViewEncapsulation.Emulated, // vs None | ShadowDom
  host: {
    // Static + bound host bindings/listeners without decorators:
    class: 'io-reference',
    '[attr.role]': '"group"',
    '(click)': 'onHostClick()',
  },
  // providers / viewProviders: [...],  // DI scoping (see DI reference)
  // exportAs: 'ioRef',                 // reference the instance in templates
  // imports: [...],                    // standalone component's dependencies
})
export class IoReference {
  // ---------------------------------------------------------------------------
  // INPUTS — 4 ways.
  // ---------------------------------------------------------------------------
  @Input() legacyInput = '';                       // classic decorator
  @Input({ required: true }) requiredLegacy!: string; // required variant
  @Input({ alias: 'labelText' }) label = '';       // aliased
  // Signal inputs (Angular 17.1+):
  readonly name = input<string>('');               // optional, default ''
  readonly id = input.required<number>();          // required signal input
  readonly aliased = input<string>('', { alias: 'data-x' });
  // Input transform (coerce/normalize incoming value):
  readonly disabled = input(false, { transform: (v: boolean | string) => v === '' || v === true });

  // ---------------------------------------------------------------------------
  // OUTPUTS — decorator, function, and RxJS interop.
  // ---------------------------------------------------------------------------
  @Output() legacyChange = new EventEmitter<string>(); // classic
  readonly saved = output<number>();                   // function output
  readonly renamed = output<string>({ alias: 'nameChange' });
  private readonly clicks$ = new Subject<void>();
  readonly clicked = outputFromObservable(this.clicks$); // output from a stream

  // ---------------------------------------------------------------------------
  // MODEL — two-way bindable input+output pair: `[(value)]`.
  // ---------------------------------------------------------------------------
  readonly value = model<string>('');       // enables banana-in-a-box binding
  readonly checked = model.required<boolean>();

  // ---------------------------------------------------------------------------
  // QUERIES — signal-based (preferred) & options.
  //   viewChild/viewChildren  → elements/components in THIS component's template.
  //   contentChild/contentChildren → PROJECTED content (inside <ng-content>).
  // ---------------------------------------------------------------------------
  readonly para = viewChild<ElementRef<HTMLParagraphElement>>('para');
  readonly paraRequired = viewChild.required<ElementRef>('para');
  readonly allParas = viewChildren<ElementRef>('para');
  readonly projected = contentChild<ElementRef>('projectedRef');
  readonly projectedAll = contentChildren<ElementRef>('projectedRef');
  // Decorator equivalents also exist: @ViewChild / @ViewChildren /
  // @ContentChild / @ContentChildren with { read, static, descendants } options.

  onHostClick(): void {
    this.clicks$.next();
  }

  emitAll(): void {
    this.legacyChange.emit('x');
    this.saved.emit(this.id());
    this.renamed.emit(this.name());
    // Convert an output back into an Observable when needed:
    const stream = outputToObservable(this.saved);
    void stream;
  }
}

/**
 * =============================================================================
 * ALL LIFECYCLE HOOKS, in execution order.
 * =============================================================================
 */
export class LifecycleReference
  implements
    OnChanges,
    OnInit,
    DoCheck,
    AfterContentInit,
    AfterContentChecked,
    AfterViewInit,
    AfterViewChecked,
    OnDestroy
{
  ngOnChanges(_changes: SimpleChanges): void {} // 1) inputs set/changed
  ngOnInit(): void {}                            // 2) once, after first ngOnChanges
  ngDoCheck(): void {}                           // 3) every change-detection run
  ngAfterContentInit(): void {}                  // 4) projected content ready
  ngAfterContentChecked(): void {}               // 5) after content checked
  ngAfterViewInit(): void {}                     // 6) view + child views ready
  ngAfterViewChecked(): void {}                  // 7) after view checked
  ngOnDestroy(): void {}                         // 8) cleanup before removal
}
