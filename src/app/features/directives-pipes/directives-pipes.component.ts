import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UpperCasePipe } from '@angular/common';
import { CardComponent } from '../../shared/components/card/card.component';
import { HighlightDirective } from '../../shared/directives/highlight.directive';
import { UnlessDirective } from '../../shared/directives/unless.directive';
import { TruncatePipe } from '../../shared/pipes/truncate.pipe';

/**
 * =============================================================================
 * CONCEPT HUB: Directives & Pipes in action
 * =============================================================================
 *
 * A demo screen that USES the reusable building blocks defined in `shared/`:
 *  - `appHighlight`  → custom ATTRIBUTE directive (hover to change background).
 *  - `*appUnless`    → custom STRUCTURAL directive (inverse of *ngIf).
 *  - `truncate`      → custom PURE pipe (shorten text).
 *  - `uppercase`     → a BUILT-IN Angular pipe (for contrast with custom ones).
 *  - `[(ngModel)]`   → two-way binding driving all three examples.
 *
 * WHERE USED: the `/directives-pipes` route.
 */
@Component({
  selector: 'app-directives-pipes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    UpperCasePipe,
    CardComponent,
    HighlightDirective,
    UnlessDirective,
    TruncatePipe,
  ],
  template: `
    <h1>Directives & Pipes</h1>

    <app-card heading="Attribute directive: appHighlight">
      <p appHighlight="#d3f9d8">Hover me — the background changes.</p>
      <p [appHighlight]="'#ffe3e3'">Hover me — different color via binding.</p>
    </app-card>

    <app-card heading="Structural directive: *appUnless">
      <label><input type="checkbox" [(ngModel)]="hideSecret" /> hide the secret</label>
      <p *appUnless="hideSecret" class="secret">🎉 The secret is visible!</p>
    </app-card>

    <app-card heading="Pipes: custom truncate + built-in uppercase">
      <textarea [(ngModel)]="text" rows="3"></textarea>
      <p>Truncated (20): <strong>{{ text() | truncate:20 }}</strong></p>
      <p>Upper: <strong>{{ text() | uppercase }}</strong></p>
    </app-card>
  `,
  styles: [
    `
      app-card { display: block; margin-bottom: 1rem; }
      .secret { padding: 0.5rem; background: #fff3bf; border-radius: 6px; }
      textarea { width: 100%; border-radius: 6px; border: 1px solid #cbd5e1; padding: 0.5rem; }
    `,
  ],
})
export class DirectivesPipesComponent {
  hideSecret = false;
  readonly text = signal('Angular directives and pipes are powerful building blocks.');
}
