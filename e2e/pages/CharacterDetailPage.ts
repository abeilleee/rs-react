import { expect, type Locator, type Page } from '@playwright/test';

export class CharacterDetailPage {
  readonly page: Page;
  readonly detail: Locator;
  readonly heading: Locator;
  readonly closeBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.detail = page.getByTestId('character-detail');
    this.heading = this.detail.getByRole('heading', { level: 3 }).first();
    this.closeBtn = this.detail.getByRole('button', { name: 'Close details' });
  }

  async close() {
    await expect(this.closeBtn).toBeVisible();
    await this.closeBtn.click();
  }

  async expectCharacterIdInUrl(id: number) {
    await expect(this.page).toHaveURL(new RegExp(`/characters/${id}(?:[?#]|$)`, 'u'));
  }

  async expectCharacterName(name: string) {
    await expect(this.heading).toContainText(name);
  }
}
