import { expect } from '@playwright/test';
import { CatalogPage } from './pages/CatalogPage';
import { test as testWithMocks } from './fixtures';
import { character1, character2 } from './fixtures/characters';

testWithMocks('url has search params after search', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.goto();

  await catalog.search('rick');

  await catalog.expectSearchInUrl('rick');
  await catalog.expectPageInUrl(1);
});

testWithMocks('search filters the list to matching characters', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.goto();

  // before searching
  await expect(page.getByText(character1.name)).toBeVisible();
  await expect(page.getByText(character2.name)).toBeVisible();

  await catalog.search('rick');

  // after searching
  await expect(page.getByText(character1.name)).toBeVisible();
  await expect(page.getByText(character2.name)).toBeHidden();

  // URL reflects search and page reset
  await catalog.expectSearchInUrl('rick');
  await catalog.expectPageInUrl(1);
});

testWithMocks('search reset page to 1', async ({ page }) => {
  const catalog = new CatalogPage(page);
  await catalog.goto('?page=2');

  await catalog.search('morty');

  await catalog.expectPageInUrl(1);
  await catalog.expectSearchInUrl('morty');
});
