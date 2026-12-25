import { DEFAULT_THEME, Theme, THEME_STORAGE_KEY } from '@/constants';

export const isTheme = (value: unknown): value is Theme =>
  typeof value === 'string' && Object.values(Theme).includes(value as Theme);

export const getTheme = (): Theme => {
  if (typeof window === 'undefined') {
    return DEFAULT_THEME;
  }

  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);

    if (!raw) {
      return DEFAULT_THEME;
    }

    const parsed = JSON.parse(raw);

    if (!isTheme(parsed)) {
      return DEFAULT_THEME;
    }

    return parsed;
  } catch {
    return DEFAULT_THEME;
  }
};

export const setTheme = (theme: Theme): void => {
  if (!isTheme(theme)) {
    return;
  }

  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
  } catch {
    // ignore
  }
};
