import { Pipe, PipeTransform } from '@angular/core';

/**
 * =============================================================================
 * CONCEPT: Custom pipe WITH ARGUMENTS (parameterized transform)
 * =============================================================================
 *
 * WHAT IT IS: a pipe whose `transform` takes extra args after the value
 * (`value | filterBy:key:match`). Everything after the first colon is an arg.
 *
 * WHAT IT'S USED FOR: filtering a list in the template by a field value.
 *
 * WHERE IT'S USED: `product-list.component` to filter products by category
 * (`products | filterBy:'category':selectedCategory()`).
 *
 * IMPORTANT PERFORMANCE CAVEAT
 * ----------------------------
 * Because this is a PURE pipe, filtering only re-runs when the array REFERENCE
 * changes — great for perf, but it won't react to in-place mutations. Angular
 * officially recommends doing filtering/sorting in the COMPONENT (or with
 * signals/computed) for large or frequently-changing lists. It's shown here to
 * teach the mechanics and this exact trade-off.
 */
@Pipe({
  name: 'filterBy',
  standalone: true,
})
export class FilterByPipe implements PipeTransform {
  transform<T>(items: T[] | null, key: keyof T, value: unknown): T[] {
    if (!items) {
      return [];
    }
    if (value === '' || value === null || value === undefined) {
      return items;
    }
    return items.filter((item) => item[key] === value);
  }
}
