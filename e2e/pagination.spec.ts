import { expect } from '@playwright/test';
import { CatalogPage } from './pages/CatalogPage';
import { test as testWithMocks } from './fixtures';

testWithMocks('root route has page=1 by default', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/[?&]page=1/iu);
});

testWithMocks('prev button goes back to the previous page', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.goto('?page=2');
  await catalog.clickPrev();
  await catalog.expectPageInUrl(1);
});

testWithMocks('next button advances to the next page', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.goto('?page=1');
  await catalog.clickNext();
  await catalog.expectPageInUrl(2);
});

testWithMocks('clicking page 2 sets page=2 in the URL', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.goto('?page=1');
  await catalog.clickPageNumber(2);
  await catalog.expectPageInUrl(2);
});
