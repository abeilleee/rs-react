import { fetchProducts } from '@/api/api';
import { product, product2 } from '@/test/fixtures';
import { Category, type Product } from '@/types';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { mapProducts } from '@/utils/mapProducts';
import { useCatalogStoreBase } from './catalog.store';

vi.mock('@/api/api', () => ({
  fetchProducts: vi.fn(),
}));

vi.mock('@/utils/mapProducts', () => ({
  mapProducts: vi.fn(),
}));

vi.mock('@/utils/getErrorMessage', () => ({
  getErrorMessage: vi.fn(),
}));

const mockedFetch = vi.mocked(fetchProducts);
const mockedMap = vi.mocked(mapProducts);
const mockedError = vi.mocked(getErrorMessage);

const rawProducts: Product[] = [product, product2];

const mappedProducts = new Map<Category, Product[]>([
  [Category.Electronics, [product]],
  [Category.Jewelery, [product2]],
]);

beforeEach(() => {
  useCatalogStoreBase.setState({
    products: new Map(),
    activeTab: Category.All,
    loading: false,
    error: null,
  });
  vi.clearAllMocks();
});

describe('catalog.store', () => {
  it('sets the active tab', () => {
    useCatalogStoreBase.getState().setActiveTab(Category.Men);
    expect(useCatalogStoreBase.getState().activeTab).toBe(Category.Men);
  });

  it('fetches products and stores the mapped result', async () => {
    mockedFetch.mockResolvedValue(rawProducts);
    mockedMap.mockReturnValue(mappedProducts);

    await useCatalogStoreBase.getState().getProducts();

    expect(mockedFetch).toHaveBeenCalledTimes(1);
    expect(mockedMap).toHaveBeenCalledWith(rawProducts);
    expect(useCatalogStoreBase.getState().products).toBe(mappedProducts);
  });

  it('sets loading to true while fetching and false after', async () => {
    mockedFetch.mockResolvedValue(rawProducts);
    mockedMap.mockReturnValue(mappedProducts);

    const promise = useCatalogStoreBase.getState().getProducts();

    expect(useCatalogStoreBase.getState().loading).toBe(true);

    await promise;

    expect(useCatalogStoreBase.getState().loading).toBe(false);
  });

  it('clears the previous error when fetching', async () => {
    useCatalogStoreBase.setState({ error: 'old error' });
    mockedFetch.mockResolvedValue(rawProducts);
    mockedMap.mockReturnValue(mappedProducts);

    await useCatalogStoreBase.getState().getProducts();

    expect(useCatalogStoreBase.getState().error).toBeNull();
  });

  it('sets the error message when fetching fails', async () => {
    const err = new Error('boom');
    mockedFetch.mockRejectedValue(err);
    mockedError.mockReturnValue('boom');

    await useCatalogStoreBase.getState().getProducts();

    expect(mockedError).toHaveBeenCalledWith(err);
    expect(useCatalogStoreBase.getState().error).toBe('boom');
  });

  it('resets loading to false after a failure', async () => {
    mockedFetch.mockRejectedValue(new Error('boom'));
    mockedError.mockReturnValue('boom');

    await useCatalogStoreBase.getState().getProducts();

    expect(useCatalogStoreBase.getState().loading).toBe(false);
  });

  it('does not fetch again while already loading', async () => {
    useCatalogStoreBase.setState({ loading: true });

    await useCatalogStoreBase.getState().getProducts();

    expect(mockedFetch).not.toHaveBeenCalled();
  });
});
