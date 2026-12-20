import { http, HttpResponse } from 'msw';
import { character1, character2, charactersPage1, charactersPage2 } from '@/tests/fixtures';
import { BASE_URL } from '@/api/api';

const HTTP_STATUS = {
  NOT_FOUND: 404,
} as const;

export const handlers = [
  http.get(BASE_URL, ({ request }) => {
    const url = new URL(request.url);
    const page = url.searchParams.get('page');
    const name = url.searchParams.get('name');

    if (name) {
      const query = name.toLowerCase();
      const results = [character1, character2].filter((c) => c.name.toLowerCase().includes(query));

      if (results.length === 0) {
        return HttpResponse.json({ error: 'Not found' }, { status: HTTP_STATUS.NOT_FOUND });
      }

      return HttpResponse.json({
        info: { count: results.length, pages: 1, next: null, prev: null },
        results,
      });
    }

    if (page === '2') {
      return HttpResponse.json(charactersPage2);
    }

    return HttpResponse.json(charactersPage1);
  }),

  http.get(`${BASE_URL}/:id`, ({ params }) => {
    const id = Number(params.id);
    const character = [character1, character2].find((c) => c.id === id);

    if (!character) {
      return HttpResponse.json({ error: 'Character not found' }, { status: HTTP_STATUS.NOT_FOUND });
    }

    return HttpResponse.json(character);
  }),
];
