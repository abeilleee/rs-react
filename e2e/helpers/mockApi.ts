import type { Page, Route } from '@playwright/test';
import { character1, character2, charactersPage1, pages } from '../fixtures/characters';

const endpoint = 'https://rickandmortyapi.com/api/character**';
const allCharacters = [character1, character2];

const HTTP_STATUS = {
  SUCCESS: 200,
  NOT_FOUND: 404,
} as const;

const fulfillJson = (route: Route, body: unknown, status: number = HTTP_STATUS.SUCCESS) =>
  route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });

export const mockCharactersApi = async (page: Page) => {
  await page.route(endpoint, (route) => {
    const url = new URL(route.request().url());
    const pathname = url.pathname;
    const pageParam = url.searchParams.get('page');
    const searchParam = url.searchParams.get('name');

    // Extract the character id (character/2)
    const detailMatch = /\/character\/(\d+)$/u.exec(pathname);

    if (detailMatch) {
      const id = Number(detailMatch[1]);
      const character = allCharacters.find((c) => c.id === id);

      return fulfillJson(
        route,
        character ?? { error: 'Character not found' },
        character ? HTTP_STATUS.SUCCESS : HTTP_STATUS.NOT_FOUND,
      );
    }

    // Skip avatar requests
    if (/\/character\/avatar\//u.test(pathname)) {
      return route.abort();
    }

    if (searchParam) {
      const lowered = searchParam.toLowerCase();
      const results = allCharacters.filter((c) => c.name.toLowerCase().includes(lowered));

      if (results.length === 0) {
        return fulfillJson(route, { error: 'Not found' }, HTTP_STATUS.NOT_FOUND);
      }

      return fulfillJson(route, {
        info: { count: results.length, pages: 1, next: null, prev: null },
        results,
      });
    }

    return fulfillJson(route, pages[pageParam ?? '1'] ?? charactersPage1);
  });
};
