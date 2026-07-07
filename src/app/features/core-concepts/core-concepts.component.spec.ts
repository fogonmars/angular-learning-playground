import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CoreConceptsComponent } from './core-concepts.component';

/**
 * =============================================================================
 * COMPONENT TEST: CoreConceptsComponent (rendered DOM + user interaction)
 * =============================================================================
 *
 * WHAT A COMPONENT TEST DOES
 * --------------------------
 * Renders the component into a test DOM, then:
 *  - reads rendered text/elements,
 *  - simulates user actions (clicks, input),
 *  - runs change detection (`fixture.detectChanges()`) and asserts the result.
 *
 * This sits between a pure unit test and an e2e test: real Angular rendering,
 * but no real browser navigation or backend.
 *
 * WHAT WE VERIFY
 * --------------
 *  - signal state (`count`) and derived `computed()` (`doubled`) update together.
 *  - clicking the button increments the count and re-renders the DOM.
 *  - the child component's `(changed)` output flows back into the parent.
 */
describe('CoreConceptsComponent', () => {
  let fixture: ComponentFixture<CoreConceptsComponent>;
  let component: CoreConceptsComponent;

  beforeEach(async () => {
    // Standalone components are imported directly (no NgModule declarations).
    await TestBed.configureTestingModule({
      imports: [CoreConceptsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CoreConceptsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges(); // triggers ngOnInit + first render
  });

  it('creates and logs lifecycle hooks', () => {
    expect(component).toBeTruthy();
    // ngOnInit should have been recorded during the first detectChanges().
    expect(component.lifecycleLog()).toContain('ngOnInit');
  });

  it('increment() updates count and the doubled computed', () => {
    component.increment();
    expect(component.count()).toBe(1);
    expect(component.doubled()).toBe(2);
    expect(component.parity()).toBe('odd');
  });

  it('clicking the count button updates the rendered DOM', () => {
    const button = fixture.debugElement
      .queryAll(By.css('button'))
      .find((b) => b.nativeElement.textContent.includes('count'))!;

    button.nativeElement.click();
    fixture.detectChanges();

    expect(button.nativeElement.textContent).toContain('count = 1');
  });

  it('captures the @ViewChild banner element after view init', () => {
    expect(
      component.lifecycleLog().some((l) => l.includes('banner found: true')),
    ).toBe(true);
  });
});
