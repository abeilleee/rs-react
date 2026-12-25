import { HTTP_STATUS } from '@/constants';
import { BASE_URL, fetchProducts } from './api';
import { HttpError } from './HttpError';

const products = [
  { id: 1, title: 'A' },
  { id: 2, title: 'B' },
];

const makeResponse = () =>
  new Response(JSON.stringify(products), {
    status: HTTP_STATUS.SUCCESS,
    headers: { 'Content-Type': 'application/json' },
  });

describe('fetchProducts', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('returns products on 200', async () => {
    fetchMock.mockResolvedValue(makeResponse());

    const result = await fetchProducts();

    expect(result).toEqual(products);
  });

  it('requests the correct URL', async () => {
    fetchMock.mockResolvedValue(makeResponse());

    await fetchProducts();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0];

    expect(url.toString()).toBe(BASE_URL);
  });

  it('passes the abort signal through', async () => {
    fetchMock.mockResolvedValue(makeResponse());
    const controller = new AbortController();

    await fetchProducts(controller.signal);

    const [, init] = fetchMock.mock.calls[0];
    expect(init?.signal).toBe(controller.signal);
  });

  it('throws HttpError with status on non-ok response', async () => {
    fetchMock.mockResolvedValue(new Response('Not found', { status: HTTP_STATUS.NOT_FOUND }));

    await expect(fetchProducts()).rejects.toBeInstanceOf(HttpError);
    await expect(fetchProducts()).rejects.toMatchObject({ status: HTTP_STATUS.NOT_FOUND });
  });

  it('rethrows network errors', async () => {
    const error = new TypeError('Failed to fetch');
    fetchMock.mockRejectedValue(error);

    await expect(fetchProducts()).rejects.toBe(error);
  });

  it('rethrows abort errors', async () => {
    const controller = new AbortController();
    const abortError = new DOMException('The operation was aborted', 'AbortError');
    fetchMock.mockRejectedValue(abortError);
    controller.abort();

    await expect(fetchProducts(controller.signal)).rejects.toBe(abortError);
  });
});
