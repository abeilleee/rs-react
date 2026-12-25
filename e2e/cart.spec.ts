import { expect, test } from '@playwright/test';
import { addFirstToCart, expectCartCount, openCart, stubProducts } from './helpers';

test.beforeEach(async ({ page }) => {
  await stubProducts(page);
  await page.goto('/');
});

test('adds a product to the cart and shows the badge', async ({ page }) => {
  await addFirstToCart(page);
  await expectCartCount(page, 1);
});

test('changes quantity in the cart', async ({ page }) => {
  await addFirstToCart(page);
  await openCart(page);

  await page.getByRole('list').getByRole('button', { name: '+' }).first().click();
  await expect(page.getByText('2 pcs')).toBeVisible();
  await expectCartCount(page, 2);
});
