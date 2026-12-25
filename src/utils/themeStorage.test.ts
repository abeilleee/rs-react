import { DEFAULT_THEME, Theme, THEME_STORAGE_KEY } from '@/constants';
import { getTheme, isTheme, setTheme } from './themeStorage';

describe('isTheme', () => {
  it('returns true for a valid theme value', () => {
    expect(isTheme(Theme.Light)).toBe(true);
    expect(isTheme(Theme.Dark)).toBe(true);
  });

  it('returns false for an invalid string', () => {
    expect(isTheme('blue')).toBe(false);
  });

  it('returns false for non-string values', () => {
    expect(isTheme(null)).toBe(false);
    expect(isTheme(1)).toBe(false);
    expect(isTheme({})).toBe(false);
  });
});

describe('getTheme', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns DEFAULT_THEME when nothing is stored', () => {
    expect(getTheme()).toBe(DEFAULT_THEME);
  });

  it('returns the stored theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(Theme.Dark));
    expect(getTheme()).toBe(Theme.Dark);
  });

  it('returns DEFAULT_THEME when the stored value is invalid', () => {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify('blue'));
    expect(getTheme()).toBe(DEFAULT_THEME);
  });

  it('returns DEFAULT_THEME when the stored value is not valid JSON', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'not-json');
    expect(getTheme()).toBe(DEFAULT_THEME);
  });

  it('returns DEFAULT_THEME when localStorage.getItem throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('boom');
    });

    expect(getTheme()).toBe(DEFAULT_THEME);

    vi.restoreAllMocks();
  });
});

describe('setTheme', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('stores the theme as JSON', () => {
    setTheme(Theme.Dark);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(JSON.stringify(Theme.Dark));
  });

  it('does not store an invalid theme', () => {
    setTheme('blue' as Theme);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });

  it('does not throw when localStorage.setItem throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('boom');
    });

    expect(() => setTheme(Theme.Dark)).not.toThrow();

    vi.restoreAllMocks();
  });
});
