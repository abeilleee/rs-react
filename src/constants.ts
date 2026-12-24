import { Category } from './types';

export enum Theme {
  Light = 'light',
  Dark = 'dark',
}

export const THEME_STORAGE_KEY = 'abeilleee:mini-shop-theme';
export const CART_STORAGE_KEY = 'abeilleee:mini-shop-cart';
export const DEFAULT_THEME = Theme.Light;

export const HTTP_STATUS = {
  SUCCESS: 200,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

export const CATEGORY_MAP: Record<string, Category> = {
  "men's clothing": Category.Men,
  "women's clothing": Category.Women,
  jewelery: Category.Jewelery,
  electronics: Category.Electronics,
};

export const CATEGORIES = Object.values(Category);
