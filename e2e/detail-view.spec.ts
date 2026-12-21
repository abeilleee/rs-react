import { expect } from '@playwright/test';
import { CatalogPage } from './pages/CatalogPage';
import { CharacterDetailPage } from './pages/CharacterDetailPage';
import { test as testWithMocks } from './fixtures';
import { character1 } from './fixtures/characters';

testWithMocks('clicking a card opens the detail view next to the list', async ({ page }) => {
  const catalog = new CatalogPage(page);
  const detail = new CharacterDetailPage(page);

  await catalog.goto('?page=1');

  const firstCard = page.getByText(character1.name);
  await expect(firstCard).toBeVisible();
  await firstCard.click();

  await detail.expectCharacterIdInUrl(character1.id);
  await detail.expectCharacterName(character1.name);

  await expect(detail.closeBtn).toBeVisible();

  await expect(catalog.pagination).toBeVisible();
});

testWithMocks('close button hides the detail view', async ({ page }) => {
  const catalog = new CatalogPage(page);
  const detail = new CharacterDetailPage(page);

  await catalog.goto('?page=1');

  const firstCard = page.getByText(character1.name);
  await firstCard.click();
  await detail.expectCharacterIdInUrl(character1.id);

  await detail.close();

  await expect(page).toHaveURL(/\/characters\?/u);
  await expect(page).not.toHaveURL(/\/characters\/\d+/u);

  await expect(catalog.pagination).toBeVisible();
  await expect(firstCard).toBeVisible();
});
