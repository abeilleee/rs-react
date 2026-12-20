import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { character1, charactersPage1 } from '@/tests/fixtures';
import { fetchCharacter, fetchCharacters, BASE_URL } from './api';
import { HttpError } from './HttpError';
import { HTTP_STATUS } from '@/constants';

describe('fetchCharacters', () => {
  it('returns the characters page', async () => {
    const data = await fetchCharacters({ page: 1 });
    expect(data).toEqual(charactersPage1);
  });

  it('requests the page from the URL', async () => {
    let requestedUrl: string | undefined;

    server.use(
      http.get(BASE_URL, ({ request }) => {
        requestedUrl = request.url;
        return HttpResponse.json(charactersPage1);
      }),
    );

    await fetchCharacters({ page: 3 });
    expect(requestedUrl).toContain('page=3');
  });

  it('includes the name param when search is provided', async () => {
    let requestedUrl: string | undefined;

    server.use(
      http.get(BASE_URL, ({ request }) => {
        requestedUrl = request.url;
        return HttpResponse.json(charactersPage1);
      }),
    );

    await fetchCharacters({ page: 1, search: 'rick' });
    expect(requestedUrl).toContain('name=rick');
  });

  it('omits the name param when search is not provided', async () => {
    let requestedUrl: string | undefined;

    server.use(
      http.get(BASE_URL, ({ request }) => {
        requestedUrl = request.url;
        return HttpResponse.json(charactersPage1);
      }),
    );

    await fetchCharacters({ page: 1 });
    expect(requestedUrl).not.toContain('name=');
  });

  it('throws HttpError with the status on a non-ok response', async () => {
    server.use(
      http.get(BASE_URL, () =>
        HttpResponse.json({ error: 'Server error' }, { status: HTTP_STATUS.SERVER_ERROR }),
      ),
    );

    await expect(fetchCharacters({ page: 1 })).rejects.toThrow(HttpError);
    await expect(fetchCharacters({ page: 1 })).rejects.toMatchObject({
      status: HTTP_STATUS.SERVER_ERROR,
    });
  });

  it('throws HttpError(404) on a 404 response', async () => {
    server.use(
      http.get(BASE_URL, () =>
        HttpResponse.json({ error: 'Not found' }, { status: HTTP_STATUS.NOT_FOUND }),
      ),
    );

    await expect(fetchCharacters({ page: 1 })).rejects.toMatchObject({
      status: HTTP_STATUS.NOT_FOUND,
    });
  });

  it('passes the AbortSignal to fetch and rejects on abort', async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(fetchCharacters({ page: 1 }, controller.signal)).rejects.toThrow();
  });
});

describe('fetchCharacter', () => {
  it('returns the character by id', async () => {
    const data = await fetchCharacter(1);
    expect(data).toEqual(character1);
  });

  it('requests /character/:id', async () => {
    let requestedUrl: string | undefined;

    server.use(
      http.get(`${BASE_URL}/:id`, ({ request }) => {
        requestedUrl = request.url;
        return HttpResponse.json(character1);
      }),
    );

    await fetchCharacter(42);
    expect(requestedUrl).toContain('/character/42');
  });

  it('throws HttpError(404) when the character is not found', async () => {
    server.use(
      http.get(`${BASE_URL}/:id`, () =>
        HttpResponse.json({ error: 'Character not found' }, { status: HTTP_STATUS.NOT_FOUND }),
      ),
    );

    await expect(fetchCharacter(999)).rejects.toMatchObject({ status: HTTP_STATUS.NOT_FOUND });
  });
});
