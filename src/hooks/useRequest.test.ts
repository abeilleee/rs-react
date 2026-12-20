import { useCallback } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { useRequest } from './useRequest';
import { fetchCharacters, fetchCharacter, BASE_URL } from '@/api/api';
import { character1, character2, charactersPage1 } from '@/tests/fixtures';
import { HTTP_STATUS } from '@/constants';

const fetchPage1 = (signal: AbortSignal) => fetchCharacters({ page: 1 }, signal);
const fetchCharacter1 = (signal: AbortSignal) => fetchCharacter(1, signal);

describe('useRequest', () => {
  it('starts in the loading state', () => {
    const { result } = renderHook(() => useRequest({ fetchFn: fetchPage1 }));

    expect(result.current.state).toEqual({ status: 'loading' });
  });

  it('sets success with data when the request resolves', async () => {
    const { result } = renderHook(() => useRequest({ fetchFn: fetchPage1 }));

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'success',
        data: charactersPage1,
      });
    });
  });

  it('sets empty when the request fails with 404', async () => {
    server.use(
      http.get(BASE_URL, () =>
        HttpResponse.json({ error: 'Not found' }, { status: HTTP_STATUS.NOT_FOUND }),
      ),
    );

    const { result } = renderHook(() => useRequest({ fetchFn: fetchPage1 }));

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'empty' });
    });
  });

  it('sets error with the message when the request fails with a http error', async () => {
    server.use(
      http.get(BASE_URL, () =>
        HttpResponse.json({ error: 'Server error' }, { status: HTTP_STATUS.SERVER_ERROR }),
      ),
    );

    const { result } = renderHook(() => useRequest({ fetchFn: fetchPage1 }));

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'error',
        message: `Server responded with an error ${HTTP_STATUS.SERVER_ERROR}. Please try again.`,
      });
    });
  });

  it('sets error for a network failure', async () => {
    server.use(http.get(BASE_URL, () => HttpResponse.error()));

    const { result } = renderHook(() => useRequest({ fetchFn: fetchPage1 }));

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'error',
        message: 'Network problem: unable to reach the server.',
      });
    });
  });

  it('fetches a character by id', async () => {
    const { result } = renderHook(() => useRequest({ fetchFn: fetchCharacter1 }));

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'success',
        data: character1,
      });
    });
  });

  it('sets empty when the character is not found', async () => {
    server.use(
      http.get(`${BASE_URL}/:id`, () =>
        HttpResponse.json({ error: 'Character not found' }, { status: HTTP_STATUS.NOT_FOUND }),
      ),
    );

    const { result } = renderHook(() => useRequest({ fetchFn: fetchCharacter1 }));

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'empty' });
    });
  });

  it('re-fetches when fetchFn changes', async () => {
    const { result, rerender } = renderHook(
      ({ id }) => {
        const fetchFn = useCallback((signal: AbortSignal) => fetchCharacter(id, signal), [id]);
        return useRequest({ fetchFn });
      },
      { initialProps: { id: 1 } },
    );

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'success', data: character1 });
    });

    rerender({ id: 2 });

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'success', data: character2 });
    });
  });

  it('aborts the request on unmount', () => {
    let capturedSignal: AbortSignal | undefined;

    const fetchFn = vi.fn((signal: AbortSignal) => {
      capturedSignal = signal;
      return new Promise(() => {});
    });

    const { unmount } = renderHook(() => useRequest({ fetchFn }));

    expect(capturedSignal?.aborted).toBe(false);

    unmount();

    expect(capturedSignal?.aborted).toBe(true);
  });

  it('does not set success if the request resolves after abort', async () => {
    let resolveFetch!: (value: { id: number }) => void;
    const fetchFn1 = vi.fn(
      () =>
        new Promise<{ id: number }>((resolve) => {
          resolveFetch = resolve;
        }),
    );
    const fetchFn2 = vi.fn().mockResolvedValue({ id: 2 });

    const { result, rerender } = renderHook(({ fetchFn }) => useRequest({ fetchFn }), {
      initialProps: { fetchFn: fetchFn1 },
    });

    rerender({ fetchFn: fetchFn2 });
    resolveFetch({ id: 1 });

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'success', data: { id: 2 } });
    });
  });

  it('does not set error if the request rejects after abort', async () => {
    let rejectFetch!: (error: unknown) => void;
    const fetchFn1 = vi.fn(
      () =>
        new Promise<unknown>((_, reject) => {
          rejectFetch = reject;
        }),
    );
    const fetchFn2 = vi.fn().mockResolvedValue({ id: 2 });

    const { result, rerender } = renderHook(({ fetchFn }) => useRequest({ fetchFn }), {
      initialProps: { fetchFn: fetchFn1 },
    });

    rerender({ fetchFn: fetchFn2 });
    rejectFetch(new Error('boom'));

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'success', data: { id: 2 } });
    });
  });

  it('does not set error when getErrorMessage returns null', async () => {
    const fetchFn = vi
      .fn()
      .mockRejectedValue(new DOMException('The operation was aborted', 'AbortError'));

    const { result } = renderHook(() => useRequest({ fetchFn }));

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.state).toEqual({ status: 'loading' });
  });

  it('resets to loading when fetchFn changes', async () => {
    const fetchFn1 = vi.fn().mockResolvedValue({ id: 1 });
    const fetchFn2 = vi.fn(() => new Promise(() => {}));

    const { result, rerender } = renderHook(({ fetchFn }) => useRequest({ fetchFn }), {
      initialProps: { fetchFn: fetchFn1 },
    });

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'success', data: { id: 1 } });
    });

    rerender({ fetchFn: fetchFn2 });

    expect(result.current.state).toEqual({ status: 'loading' });
  });
});
