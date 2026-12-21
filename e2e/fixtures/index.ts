import { test as base } from '@playwright/test';
import { mockCharactersApi } from '../helpers/mockApi';

// `test` with auto-registered API mocks before each test
export const test = base.extend<{ mockApi: void }>({
  mockApi: [
    async ({ page }, use) => {
      await mockCharactersApi(page);
      await use();
    },
    { auto: true },
  ],
});
