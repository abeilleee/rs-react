import { render, screen } from '@testing-library/react';
import { useCatalogStore } from '@/store/catalog.store';
import { Catalog } from './Catalog';

vi.mock('@/store/catalog.store', () => ({
  useCatalogStore: {
    use: {
      loading: vi.fn(),
      error: vi.fn(),
      getProducts: vi.fn(),
    },
  },
}));

vi.mock('@/components/Tabs', () => ({
  Tabs: () => <div data-testid="tabs" />,
}));

vi.mock('@/components/Grid', () => ({
  Grid: () => <div data-testid="grid" />,
}));

const mockedStore = vi.mocked(useCatalogStore.use);

const setup = ({ loading = false, error = null as string | null } = {}) => {
  const getProducts = vi.fn();
  mockedStore.loading.mockReturnValue(loading);
  mockedStore.error.mockReturnValue(error);
  mockedStore.getProducts.mockReturnValue(getProducts);

  render(<Catalog />);

  return { getProducts };
};

describe('Catalog', () => {
  it('calls getProducts on mount', () => {
    const { getProducts } = setup();
    expect(getProducts).toHaveBeenCalledTimes(1);
  });

  it('shows the loader while loading', () => {
    setup({ loading: true });
    expect(screen.getByText('Loading')).toBeInTheDocument();
  });

  it('does not render tabs or grid while loading', () => {
    setup({ loading: true });
    expect(screen.queryByTestId('tabs')).not.toBeInTheDocument();
    expect(screen.queryByTestId('grid')).not.toBeInTheDocument();
  });

  it('shows the error message when there is an error', () => {
    setup({ error: 'Something went wrong' });
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('renders a Reload button when there is an error', () => {
    setup({ error: 'Something went wrong' });
    expect(screen.getByRole('button', { name: /reload/iu })).toBeInTheDocument();
  });

  it('renders tabs and grid when loaded successfully', () => {
    setup();
    expect(screen.getByTestId('tabs')).toBeInTheDocument();
    expect(screen.getByTestId('grid')).toBeInTheDocument();
  });

  it('does not render loader or error when loaded successfully', () => {
    setup();
    expect(screen.queryByText('Loading')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /reload/iu })).not.toBeInTheDocument();
  });
});
