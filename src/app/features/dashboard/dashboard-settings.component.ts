import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

/**
 * CONCEPT: a lazily-loaded CHILD route component using template-driven
 * `[(ngModel)]` bound to the shared AuthService state to rename the user.
 * WHERE USED: `/dashboard/settings`.
 */
@Component({
  selector: 'app-dashboard-settings',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <h2>Settings</h2>
    <label>
      Display name
      <input [ngModel]="auth.currentUser()?.name" (ngModelChange)="rename($event)" />
    </label>
    <p class="hint">Role: {{ auth.currentUser()?.role }}</p>
  `,
  styles: [
    `
      label { display: flex; flex-direction: column; gap: 0.25rem; max-width: 320px; }
      input { padding: 0.4rem; border-radius: 6px; border: 1px solid #cbd5e1; }
      .hint { color: #64748b; }
    `,
  ],
})
export class DashboardSettingsComponent {
  readonly auth = inject(AuthService);

  rename(name: string): void {
    this.auth.login(name);
  }
}
