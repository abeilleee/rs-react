import { fireEvent, render, screen } from '@testing-library/react';
import { SearchBar } from './SearchBar';

const navigateMock = vi.fn();
let searchValue: string | null = null;

vi.mock('@tanstack/react-router', () => ({
  useSearch: () => ({ search: searchValue ?? undefined }),
  useNavigate: () => navigateMock,
}));

vi.mock('@/hooks/useDebounce', () => ({
  useDebounce: <T,>(value: T) => value,
}));

describe('SearchBar', () => {
  beforeEach(() => {
    navigateMock.mockClear();
    searchValue = null;
  });

  it('renders the search input', () => {
    render(<SearchBar />);
    expect(screen.getByPlaceholderText('Search characters...')).toBeInTheDocument();
  });

  it('renders an input with type="search"', () => {
    render(<SearchBar />);
    expect(screen.getByPlaceholderText('Search characters...')).toHaveAttribute('type', 'search');
  });

  it('initializes the input with the search value from the URL', () => {
    searchValue = 'rick';
    render(<SearchBar />);
    expect(screen.getByPlaceholderText('Search characters...')).toHaveValue('rick');
  });

  it('updates the input value when typing', () => {
    render(<SearchBar />);
    const input = screen.getByPlaceholderText('Search characters...');
    fireEvent.change(input, { target: { value: 'morty' } });
    expect(input).toHaveValue('morty');
  });

  it('navigates with page=1 and search when the debounced value changes', () => {
    render(<SearchBar />);
    const input = screen.getByPlaceholderText('Search characters...');
    fireEvent.change(input, { target: { value: 'rick' } });

    expect(navigateMock).toHaveBeenCalledWith({
      to: '.',
      search: expect.any(Function),
      replace: true,
    });

    const searchFn = navigateMock.mock.calls[0][0].search;
    expect(searchFn({ page: 3, search: undefined })).toEqual({ page: 1, search: 'rick' });
  });

  it('does not navigate when the search value matches the URL', () => {
    searchValue = 'rick';
    render(<SearchBar />);

    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('trims whitespace and passes undefined for an empty search', () => {
    searchValue = 'rick';
    render(<SearchBar />);
    const input = screen.getByPlaceholderText('Search characters...');
    fireEvent.change(input, { target: { value: '   ' } });

    expect(navigateMock).toHaveBeenCalledWith({
      to: '.',
      search: expect.any(Function),
      replace: true,
    });

    const searchFn = navigateMock.mock.calls[0][0].search;
    expect(searchFn({ page: 3, search: 'rick' })).toEqual({ page: 1, search: undefined });
  });

  it('syncs the input when the URL search changes externally', () => {
    searchValue = 'rick';
    const { rerender } = render(<SearchBar />);
    expect(screen.getByPlaceholderText('Search characters...')).toHaveValue('rick');

    searchValue = 'morty';
    rerender(<SearchBar />);
    expect(screen.getByPlaceholderText('Search characters...')).toHaveValue('morty');
  });
});
