import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { HighlightDirective } from './highlight.directive';

/**
 * =============================================================================
 * UNIT TEST: HighlightDirective (tested via a HOST component)
 * =============================================================================
 *
 * WHY A HOST COMPONENT
 * --------------------
 * A directive has no template of its own, so we can't render it alone. We create
 * a tiny TEST HOST component that USES the directive, then drive DOM events and
 * assert the directive's effect on the element. This is the standard pattern for
 * testing attribute directives.
 *
 * KEY APIs: `ComponentFixture` (wraps a rendered component), `By.directive(...)`
 * (query the element the directive is on), and dispatching real DOM events.
 */
@Component({
  standalone: true,
  imports: [HighlightDirective],
  template: `<p appHighlight="#123456">hover me</p>`,
})
class HostComponent {}

describe('HighlightDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let el: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    el = fixture.debugElement.query(By.directive(HighlightDirective))
      .nativeElement as HTMLElement;
  });

  it('has no background color by default', () => {
    expect(el.style.backgroundColor).toBe('');
  });

  it('applies the color on mouseenter and removes it on mouseleave', () => {
    el.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    // rgb form is how the browser normalizes the hex color.
    expect(el.style.backgroundColor).toBe('rgb(18, 52, 86)');

    el.dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    expect(el.style.backgroundColor).toBe('');
  });
});
