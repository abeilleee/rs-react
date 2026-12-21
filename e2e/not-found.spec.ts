import test, { expect } from '@playwright/test';

test('unknown route shows 404 page', async ({ page }) => {
  await page.goto('/this-route-does-not-exist');
  await expect(page.getByText('404')).toBeVisible();
  await expect(page.getByRole('heading', { name: /page not found/iu })).toBeVisible();
  await expect(page.getByRole('button', { name: /back to main/iu })).toBeVisible();
});
