import { expect, test } from '@playwright/test';
import { PRODUCTS } from './fixtures';
import { addFirstToCart, expectCartCount, openCart, stubProducts } from './helpers';

test.beforeEach(async ({ page }) => {
  await stubProducts(page);
  await page.goto('/');
});

test('cart persists across category switch', async ({ page }) => {
  await addFirstToCart(page);
  await expectCartCount(page, 1);

  await page.getByRole('tab', { name: 'Women', exact: true }).click();
  await expect(page.getByRole('heading', { name: PRODUCTS[0].title })).toBeHidden();
  await expectCartCount(page, 1);

  await page.getByRole('tab', { name: 'Men', exact: true }).click();
  await expect(page.getByRole('heading', { name: PRODUCTS[0].title })).toBeVisible();
  await expectCartCount(page, 1);
});

test('cart persists across opening and closing the cart', async ({ page }) => {
  await addFirstToCart(page);
  await expectCartCount(page, 1);

  await openCart(page);
  await expect(page.getByText('1 pcs')).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeHidden();

  await expectCartCount(page, 1);

  await openCart(page);
  await expect(page.getByText('1 pcs')).toBeVisible();
});

test('cart persists across reload', async ({ page }) => {
  await addFirstToCart(page);
  await expectCartCount(page, 1);

  await page.reload();

  await expectCartCount(page, 1);

  await openCart(page);
  await expect(page.getByText('1 pcs')).toBeVisible();
});
