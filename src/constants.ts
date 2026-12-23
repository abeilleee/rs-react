export enum Theme {
  Light = 'light',
  Dark = 'dark',
}

export const THEME_STORAGE_KEY = 'abeilleee:mini-shop-theme';
export const DEFAULT_THEME = Theme.Light;

export const HTTP_STATUS = {
  SUCCESS: 200,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;
