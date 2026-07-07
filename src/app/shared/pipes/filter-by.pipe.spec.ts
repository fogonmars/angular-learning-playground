import { FilterByPipe } from './filter-by.pipe';

/**
 * UNIT TEST: FilterByPipe — verifies the parameterized filtering logic and the
 * "no filter value → return everything" edge case.
 */
describe('FilterByPipe', () => {
  const pipe = new FilterByPipe();
  const items = [
    { id: 1, category: 'books' },
    { id: 2, category: 'toys' },
    { id: 3, category: 'books' },
  ];

  it('filters by the given key/value', () => {
    expect(pipe.transform(items, 'category', 'books').map((i) => i.id)).toEqual([
      1, 3,
    ]);
  });

  it('returns all items when the value is empty', () => {
    expect(pipe.transform(items, 'category', '')).toEqual(items);
  });

  it('returns [] for null input', () => {
    expect(pipe.transform(null, 'category', 'books')).toEqual([]);
  });
});
