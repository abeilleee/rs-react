import { expect, test } from '@playwright/test';
import { stubProducts, toggleTheme } from './helpers';

test.beforeEach(async ({ page }) => {
  await stubProducts(page);
  await page.goto('/');
});

test('toggles the theme', async ({ page }) => {
  const switcher = page.getByRole('switch', { name: 'Theme' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(switcher).toHaveAttribute('aria-checked', 'false');

  await toggleTheme(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(switcher).toHaveAttribute('aria-checked', 'true');

  await toggleTheme(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(switcher).toHaveAttribute('aria-checked', 'false');
});
