import { TruncatePipe } from './truncate.pipe';

/**
 * =============================================================================
 * UNIT TEST: TruncatePipe (pure function — the simplest thing to test)
 * =============================================================================
 *
 * A pure pipe is just a class with a `transform` method, so we can test it by
 * `new`-ing it directly — no TestBed needed. Fast and trivial.
 */
describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('returns short strings unchanged', () => {
    expect(pipe.transform('hello', 10)).toBe('hello');
  });

  it('truncates and appends the trailing character', () => {
    expect(pipe.transform('hello world', 5)).toBe('hello…');
  });

  it('handles null/undefined safely', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });

  it('supports a custom trail', () => {
    expect(pipe.transform('abcdef', 3, '...')).toBe('abc...');
  });
});
