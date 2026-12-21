import { render, screen } from '@testing-library/react';
import { MainPage } from './MainPage';
import { charactersPage1 } from '@/tests/fixtures';

const useCharactersMock = vi.fn();
let searchValue: { page?: number; search?: string } = {};

vi.mock('@tanstack/react-router', () => ({
  useSearch: () => searchValue,
  useNavigate: () => vi.fn(),
  Link: ({ children, to, ...props }: { children: React.ReactNode; to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('@/hooks/useCharacters', () => ({
  useCharacters: (args: { page: number; search?: string }) => useCharactersMock(args),
}));

vi.mock('@/components/SearchBar', () => ({
  SearchBar: () => <div data-testid="search-bar" />,
}));

vi.mock('@/components/Pagination', () => ({
  Pagination: ({ pages, loading }: { pages?: number; loading: boolean }) => (
    <div data-testid="pagination" data-pages={pages} data-loading={loading} />
  ),
}));

vi.mock('@/components/Catalog', () => ({
  Catalog: ({ state }: { state: { status: string } }) => (
    <div data-testid="catalog" data-status={state.status} />
  ),
}));

describe('MainPage', () => {
  beforeEach(() => {
    searchValue = {};
    useCharactersMock.mockReset();
  });

  it('passes page=1 and undefined search to useCharacters by default', () => {
    useCharactersMock.mockReturnValue({ state: { status: 'loading' } });

    render(<MainPage />);

    expect(useCharactersMock).toHaveBeenCalledWith({ page: 1, search: undefined });
  });

  it('passes page and search from the URL to useCharacters', () => {
    searchValue = { page: 3, search: 'rick' };
    useCharactersMock.mockReturnValue({ state: { status: 'loading' } });

    render(<MainPage />);

    expect(useCharactersMock).toHaveBeenCalledWith({ page: 3, search: 'rick' });
  });

  it('renders the search bar', () => {
    useCharactersMock.mockReturnValue({ state: { status: 'loading' } });

    render(<MainPage />);

    expect(screen.getByTestId('search-bar')).toBeInTheDocument();
  });

  it('renders pagination twice while loading', () => {
    useCharactersMock.mockReturnValue({ state: { status: 'loading' } });

    render(<MainPage />);

    expect(screen.getAllByTestId('pagination')).toHaveLength(2);
    expect(screen.getAllByTestId('pagination')[0]).toHaveAttribute('data-loading', 'true');
  });

  it('renders pagination twice on success', () => {
    useCharactersMock.mockReturnValue({
      state: { status: 'success', data: charactersPage1 },
    });

    render(<MainPage />);

    const paginations = screen.getAllByTestId('pagination');
    expect(paginations).toHaveLength(2);
    expect(paginations[0]).toHaveAttribute('data-pages', String(charactersPage1.info.pages));
    expect(paginations[0]).toHaveAttribute('data-loading', 'false');
  });

  it('does not render pagination on empty', () => {
    useCharactersMock.mockReturnValue({ state: { status: 'empty' } });

    render(<MainPage />);

    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  it('does not render pagination on error', () => {
    useCharactersMock.mockReturnValue({
      state: { status: 'error', message: 'Network problem' },
    });

    render(<MainPage />);

    expect(screen.queryByTestId('pagination')).not.toBeInTheDocument();
  });

  it('renders the catalog with the current state', () => {
    useCharactersMock.mockReturnValue({
      state: { status: 'success', data: charactersPage1 },
    });

    render(<MainPage />);

    const catalog = screen.getByTestId('catalog');
    expect(catalog).toHaveAttribute('data-status', 'success');
  });

  it('applies the message class for empty and error states', () => {
    useCharactersMock.mockReturnValue({ state: { status: 'empty' } });
    const { container, rerender } = render(<MainPage />);
    expect(container.firstChild).toHaveClass('message');

    useCharactersMock.mockReturnValue({
      state: { status: 'error', message: 'Error' },
    });
    rerender(<MainPage />);
    expect(container.firstChild).toHaveClass('message');
  });

  it('does not apply the message class for loading and success states', () => {
    useCharactersMock.mockReturnValue({ state: { status: 'loading' } });
    const { container, rerender } = render(<MainPage />);
    expect(container.firstChild).not.toHaveClass('message');

    useCharactersMock.mockReturnValue({
      state: { status: 'success', data: charactersPage1 },
    });
    rerender(<MainPage />);
    expect(container.firstChild).not.toHaveClass('message');
  });
});
