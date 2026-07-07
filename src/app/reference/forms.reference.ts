/**
 * =============================================================================
 * REFERENCE (education-only): Forms — reactive & template-driven, all the pieces
 * =============================================================================
 *
 * Docs: https://angular.dev/guide/forms
 *       https://angular.dev/guide/forms/reactive-forms
 *       https://angular.dev/guide/forms/form-validation
 */
import { inject, Injectable } from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { map, Observable, of } from 'rxjs';

// -----------------------------------------------------------------------------
// CUSTOM VALIDATORS — synchronous and asynchronous.
// -----------------------------------------------------------------------------
export const noSpacesValidator: ValidatorFn = (
  c: AbstractControl,
): ValidationErrors | null => (/\s/.test(c.value ?? '') ? { noSpaces: true } : null);

/** A validator FACTORY that takes a parameter. */
export function minWords(min: number): ValidatorFn {
  return (c) => {
    const count = String(c.value ?? '').trim().split(/\s+/).filter(Boolean).length;
    return count >= min ? null : { minWords: { required: min, actual: count } };
  };
}

/** Async validator (e.g. "is this username taken?"). */
export const usernameTakenValidator: AsyncValidatorFn = (
  c: AbstractControl,
): Observable<ValidationErrors | null> =>
  of(c.value).pipe(map((v) => (v === 'admin' ? { taken: true } : null)));

/** A cross-field (group-level) validator. */
export const passwordsMatch: ValidatorFn = (group: AbstractControl) => {
  const pw = group.get('password')?.value;
  const confirm = group.get('confirm')?.value;
  return pw === confirm ? null : { mismatch: true };
};

@Injectable({ providedIn: 'root' })
export class ReactiveFormsReference {
  private readonly fb = inject(FormBuilder);
  private readonly nnfb = inject(NonNullableFormBuilder); // controls never null

  // ---------------------------------------------------------------------------
  // BUILDING A TYPED FORM: controls, groups, arrays; sync + async validators.
  // ---------------------------------------------------------------------------
  readonly form = this.fb.group(
    {
      // [initialValue, syncValidators, asyncValidators]
      username: this.fb.control('', {
        validators: [Validators.required, Validators.minLength(3), noSpacesValidator],
        asyncValidators: [usernameTakenValidator],
        updateOn: 'blur', // 'change' (default) | 'blur' | 'submit'
      }),
      bio: ['', [minWords(3)]],
      // Nested group with a group-level validator:
      passwords: this.fb.group(
        { password: ['', Validators.required], confirm: [''] },
        { validators: passwordsMatch },
      ),
      // Dynamic list of controls:
      tags: this.fb.array<FormControl<string>>([]),
      agree: this.nnfb.control(false, Validators.requiredTrue),
    },
    { updateOn: 'change' },
  );

  get tags(): FormArray<FormControl<string>> {
    return this.form.controls.tags;
  }

  addTag(value = ''): void {
    this.tags.push(this.nnfb.control(value));
  }

  demonstrateApi(): void {
    // Reading state (all controls & groups expose these):
    const c = this.form.controls.username;
    void [
      c.value, c.valid, c.invalid, c.pending, c.dirty, c.pristine,
      c.touched, c.untouched, c.disabled, c.errors, c.status,
    ];

    // Reacting to changes as streams:
    this.form.valueChanges.subscribe(() => {});
    this.form.statusChanges.subscribe(() => {});

    // Mutating: full vs partial updates.
    this.form.setValue({
      username: 'ada', bio: 'one two three', passwords: { password: 'x', confirm: 'x' },
      tags: [], agree: true,
    });
    this.form.patchValue({ username: 'grace' }); // partial
    this.form.reset();

    // Programmatic control state:
    c.setValidators([Validators.required]);
    c.updateValueAndValidity();
    c.markAsTouched();
    c.markAsDirty();
    c.disable();
    c.enable();
    c.setErrors({ custom: true });

    // getRawValue() includes DISABLED controls (value/patchValue exclude them).
    void this.form.getRawValue();
  }
}

/**
 * TEMPLATE-DRIVEN FORMS (for contrast) rely on directives in the template:
 *   <form #f="ngForm" (ngSubmit)="save(f.value)">
 *     <input name="email" [(ngModel)]="email" required email #e="ngModel" />
 *     <div *ngIf="e.invalid && e.touched">...</div>
 *   </form>
 * Key directives/exports: ngModel, ngModelGroup, ngForm, and control state flags
 * (valid/invalid/touched/dirty) exposed via `#x="ngModel"` template refs.
 * Docs: https://angular.dev/guide/forms/template-driven-forms
 */
