import { expect, type Locator, type Page } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;
  readonly pagination: Locator;
  readonly prevButton: Locator;
  readonly nextButton: Locator;
  readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    // use upper pagination
    this.pagination = page.getByRole('navigation', { name: 'Pagination' }).first();
    this.prevButton = this.pagination.getByRole('button', { name: 'Previous page' });
    this.nextButton = this.pagination.getByRole('button', { name: 'Next page' });
    this.searchInput = page.getByPlaceholder(/search characters/iu);
  }

  async goto(query?: string) {
    await this.page.goto(`/characters${query ?? ''}`);
    // waiting for results
    await expect(this.page.getByTestId('catalog')).not.toHaveAttribute('data-status', 'loading');
  }

  async search(value: string) {
    await this.searchInput.fill(value);
  }

  async clickPrev() {
    await expect(this.prevButton).toBeEnabled();
    await this.prevButton.click();
  }

  async clickNext() {
    await expect(this.nextButton).toBeEnabled();
    await this.nextButton.click();
  }

  async clickPageNumber(pageNumber: number) {
    const btn = this.pagination.getByRole('button', { name: String(pageNumber), exact: true });
    await expect(btn).toBeVisible();
    await btn.click();
  }

  async expectPageInUrl(pageNumber: number) {
    await expect(this.page).toHaveURL(new RegExp(`[?&]page=${pageNumber}`, 'iu'));
  }

  async expectSearchInUrl(search: string) {
    await expect(this.page).toHaveURL(new RegExp(`[?&]search=${search}`, 'iu'));
  }
}
