import { expect, type Page } from '@playwright/test';
import { PRODUCTS } from './fixtures';

const cartButton = (page: Page) => page.getByRole('button', { name: /^Cart/u });

export const stubProducts = async (page: Page) => {
  await page.route('https://fakestoreapi.com/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(PRODUCTS),
    });
  });
};

export const addFirstToCart = async (page: Page) => {
  await page
    .getByRole('button', { name: /add to cart/iu })
    .first()
    .click();
};

export const openCart = async (page: Page) => {
  await cartButton(page).click();
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible();
};

export const expectCartCount = async (page: Page, count: number) => {
  await expect(cartButton(page)).toContainText(`(${count})`);
};

export const toggleTheme = async (page: Page) => {
  await page.getByRole('switch', { name: 'Theme' }).click();
};
