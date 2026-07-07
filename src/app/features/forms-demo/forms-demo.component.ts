import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { CardComponent } from '../../shared/components/card/card.component';

/**
 * =============================================================================
 * CONCEPT HUB: Angular Forms (Reactive + Template-driven)
 * =============================================================================
 *
 * Angular offers TWO form styles; this screen shows BOTH:
 *
 *  1) REACTIVE FORMS (recommended for anything non-trivial)
 *     - The form model lives in the COMPONENT (`FormGroup`/`FormControl` built
 *       with `FormBuilder`). Explicit, synchronous, easy to test, great for
 *       dynamic forms and complex validation.
 *     - Uses `ReactiveFormsModule`, `formGroup`, `formControlName`, nested
 *       `formGroupName`, `Validators`, and a CUSTOM validator (below).
 *
 *  2) TEMPLATE-DRIVEN FORMS (fine for simple forms)
 *     - The form model is inferred from the TEMPLATE via `[(ngModel)]` +
 *       `name`. Less code, but less control. Uses `FormsModule` and `#f="ngForm"`.
 *
 * WHERE USED: the `/forms` route.
 */

/**
 * CONCEPT: a CUSTOM synchronous validator.
 * A validator is just a function `(control) => errors | null`. Returning an
 * errors object marks the control invalid; returning null marks it valid.
 * USED FOR: rules not covered by the built-in Validators (here: ban "admin").
 */
function forbiddenNameValidator(control: AbstractControl): ValidationErrors | null {
  const forbidden = /admin/i.test(control.value ?? '');
  return forbidden ? { forbiddenName: { value: control.value } } : null;
}

@Component({
  selector: 'app-forms-demo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormsModule, JsonPipe, CardComponent],
  template: `
    <h1>Forms</h1>

    <app-card heading="Reactive form (FormBuilder + validators)">
      <form [formGroup]="profileForm" (ngSubmit)="submitReactive()">
        <label>
          Username
          <input formControlName="username" />
        </label>
        @if (username.invalid && username.touched) {
          <p class="error">
            @if (username.errors?.['required']) { Username is required. }
            @if (username.errors?.['minlength']) { At least 3 characters. }
            @if (username.errors?.['forbiddenName']) { "admin" is not allowed. }
          </p>
        }

        <label>
          Email
          <input formControlName="email" type="email" />
        </label>
        @if (email.invalid && email.touched) {
          <p class="error">Enter a valid email.</p>
        }

        <div formGroupName="address" class="nested">
          <label>City <input formControlName="city" /></label>
          <label>Zip <input formControlName="zip" /></label>
        </div>

        <button type="submit" [disabled]="profileForm.invalid">Submit</button>
        <span class="status">form status: {{ profileForm.status }}</span>
      </form>

      @if (reactiveResult()) {
        <pre class="result">{{ reactiveResult() | json }}</pre>
      }
    </app-card>

    <app-card heading="Template-driven form (ngModel)">
      <form #f="ngForm" (ngSubmit)="submitTemplate(f.value)">
        <label>
          Feedback
          <textarea name="feedback" [(ngModel)]="feedback" required minlength="5"></textarea>
        </label>
        <label>
          Rating
          <select name="rating" [(ngModel)]="rating" required>
            <option [ngValue]="null" disabled>Choose…</option>
            @for (n of [1, 2, 3, 4, 5]; track n) {
              <option [ngValue]="n">{{ n }}</option>
            }
          </select>
        </label>
        <button type="submit" [disabled]="f.invalid">Send</button>
        <span class="status">valid: {{ f.valid }}</span>
      </form>

      @if (templateResult()) {
        <pre class="result">{{ templateResult() | json }}</pre>
      }
    </app-card>
  `,
  styles: [
    `
      app-card { display: block; margin-bottom: 1rem; }
      form { display: flex; flex-direction: column; gap: 0.75rem; max-width: 360px; }
      label { display: flex; flex-direction: column; gap: 0.25rem; font-weight: 600; }
      input, textarea, select { padding: 0.4rem; border-radius: 6px; border: 1px solid #cbd5e1; }
      .nested { border: 1px dashed #cbd5e1; padding: 0.5rem; border-radius: 6px; }
      .error { color: #dc2626; font-size: 0.85rem; margin: 0; }
      .status { color: #64748b; font-size: 0.85rem; }
      .result { background: #0f172a; color: #e2e8f0; padding: 0.75rem; border-radius: 8px; }
      button { padding: 0.5rem; border-radius: 6px; cursor: pointer; }
    `,
  ],
})
export class FormsDemoComponent {
  private readonly fb = inject(FormBuilder);

  readonly profileForm = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3), forbiddenNameValidator]],
    email: ['', [Validators.required, Validators.email]],
    address: this.fb.group({
      city: [''],
      zip: [''],
    }),
  });

  readonly reactiveResult = signal<unknown>(null);
  readonly templateResult = signal<unknown>(null);

  feedback = '';
  rating: number | null = null;

  get username() {
    return this.profileForm.controls.username;
  }
  get email() {
    return this.profileForm.controls.email;
  }

  submitReactive(): void {
    if (this.profileForm.valid) {
      this.reactiveResult.set(this.profileForm.getRawValue());
    }
  }

  submitTemplate(value: unknown): void {
    this.templateResult.set(value);
  }
}
