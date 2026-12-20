import { fireEvent, render, screen } from '@testing-library/react';
import { Pagination } from './Pagination';
import { getPagination } from './helpers/getPagination';

const navigateMock = vi.fn();
let searchValue: { page?: number } = {};

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
  useSearch: () => searchValue,
}));

vi.mock('@/components/PaginationSkeleton', () => ({
  PaginationSkeleton: () => <div data-testid="pagination-skeleton" />,
}));

vi.mock('@/icons/chevron-icon', () => ({
  Chevron: ({ direction }: { direction: string }) => <span data-testid={`chevron-${direction}`} />,
}));

vi.mock('./helpers/getPagination', () => ({
  getPagination: vi.fn(),
}));

const getPaginationMock = vi.mocked(getPagination);

describe('Pagination', () => {
  beforeEach(() => {
    navigateMock.mockClear();
    getPaginationMock.mockReset();
    searchValue = { page: 1 };
  });

  it('renders the skeleton when loading', () => {
    render(<Pagination loading pages={42} />);
    expect(screen.getByTestId('pagination-skeleton')).toBeInTheDocument();
  });

  it('renders nothing when pages is undefined', () => {
    const { container } = render(<Pagination loading={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing when pages is 1', () => {
    const { container } = render(<Pagination loading={false} pages={1} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders a nav with aria-label="Pagination"', () => {
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
  });

  it('renders the first and last page buttons', () => {
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '5' })).toBeInTheDocument();
  });

  it('renders the pagesArr buttons', () => {
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3, 4],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: false,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.getByRole('button', { name: '2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '4' })).toBeInTheDocument();
  });

  it('renders left dots when isLeftDotsDisplayed is true', () => {
    getPaginationMock.mockReturnValue({
      pagesArr: [4, 5],
      isLeftDotsDisplayed: true,
      isRightDotsDisplayed: false,
    });

    render(<Pagination loading={false} pages={10} />);
    expect(screen.getByText('...')).toBeInTheDocument();
  });

  it('renders right dots when isRightDotsDisplayed is true', () => {
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={10} />);
    expect(screen.getByText('...')).toBeInTheDocument();
  });

  it('renders both dots when both are displayed', () => {
    getPaginationMock.mockReturnValue({
      pagesArr: [3, 4],
      isLeftDotsDisplayed: true,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={10} />);
    expect(screen.getAllByText('...')).toHaveLength(2);
  });

  it('does not render dots when neither is displayed', () => {
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: false,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.queryByText('...')).not.toBeInTheDocument();
  });

  it('disables the previous button on the first page', () => {
    searchValue = { page: 1 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
  });

  it('enables the previous button when not on the first page', () => {
    searchValue = { page: 3 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3, 4],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: false,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
  });

  it('disables the next button on the last page', () => {
    searchValue = { page: 5 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3, 4],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: false,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('enables the next button when not on the last page', () => {
    searchValue = { page: 2 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled();
  });

  it('navigates to the next page on next click', () => {
    searchValue = { page: 2 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={5} />);
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));

    expect(navigateMock).toHaveBeenCalledWith({
      to: '.',
      search: expect.any(Function),
      replace: true,
      resetScroll: false,
    });

    const searchFn = navigateMock.mock.calls[0][0].search;
    expect(searchFn({ page: 2 })).toEqual({ page: 3 });
  });

  it('navigates to the previous page on prev click', () => {
    searchValue = { page: 3 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3, 4],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: false,
    });

    render(<Pagination loading={false} pages={5} />);
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));

    const searchFn = navigateMock.mock.calls[0][0].search;
    expect(searchFn({ page: 3 })).toEqual({ page: 2 });
  });

  it('navigates to a page number on click', () => {
    searchValue = { page: 1 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={5} />);
    fireEvent.click(screen.getByRole('button', { name: '3' }));

    const searchFn = navigateMock.mock.calls[0][0].search;
    expect(searchFn({ page: 1 })).toEqual({ page: 3 });
  });

  it('navigates to the first page on first-page click', () => {
    searchValue = { page: 3 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3, 4],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: false,
    });

    render(<Pagination loading={false} pages={5} />);
    fireEvent.click(screen.getByRole('button', { name: '1' }));

    const searchFn = navigateMock.mock.calls[0][0].search;
    expect(searchFn({ page: 3 })).toEqual({ page: 1 });
  });

  it('navigates to the last page on last-page click', () => {
    searchValue = { page: 1 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={5} />);
    fireEvent.click(screen.getByRole('button', { name: '5' }));

    const searchFn = navigateMock.mock.calls[0][0].search;
    expect(searchFn({ page: 1 })).toEqual({ page: 5 });
  });

  it('does not navigate when clicking the current page', () => {
    searchValue = { page: 2 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={5} />);
    fireEvent.click(screen.getByRole('button', { name: '2' }));

    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('marks the current page as active', () => {
    searchValue = { page: 3 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3, 4],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: false,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.getByRole('button', { name: '3' })).toHaveClass('active');
    expect(screen.getByRole('button', { name: '2' })).not.toHaveClass('active');
  });

  it('marks the first page as active on page 1', () => {
    searchValue = { page: 1 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.getByRole('button', { name: '1' })).toHaveClass('active');
  });

  it('marks the last page as active on the last page', () => {
    searchValue = { page: 5 };
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.getByRole('button', { name: '5' })).toHaveClass('active');
  });

  it('renders the left and right chevrons', () => {
    getPaginationMock.mockReturnValue({
      pagesArr: [2, 3],
      isLeftDotsDisplayed: false,
      isRightDotsDisplayed: true,
    });

    render(<Pagination loading={false} pages={5} />);
    expect(screen.getByTestId('chevron-left')).toBeInTheDocument();
    expect(screen.getByTestId('chevron-right')).toBeInTheDocument();
  });
});
