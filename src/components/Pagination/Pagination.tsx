import { useNavigate, useSearch } from '@tanstack/react-router';
import { PaginationSkeleton } from '@/components/PaginationSkeleton';
import { Chevron } from '@/icons/chevron-icon';
import { cn } from '@/utils/cn';
import { getPagination } from './helpers/getPagination';
import s from './Pagination.module.css';

interface Props {
  loading: boolean;
  /** Total pages */
  pages?: number;
}

export const Pagination = ({ pages, loading }: Props) => {
  const { page = 1 } = useSearch({ from: '/characters' });
  const navigate = useNavigate();

  if (loading) {
    return <PaginationSkeleton />;
  }

  if (!pages || pages === 1) {
    return null;
  }

  const { pagesArr, isLeftDotsDisplayed, isRightDotsDisplayed } = getPagination({
    currentPage: page,
    total: pages,
  });

  const goToPage = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), pages);

    if (clamped === page) {
      return;
    }

    navigate({
      to: '.',
      search: (prev) => ({ ...prev, page: clamped }),
      replace: true,
      resetScroll: false,
    });
  };

  return (
    <nav className={s.container} aria-label="Pagination">
      <button
        className={s.page}
        disabled={page <= 1}
        onClick={() => goToPage(page - 1)}
        aria-label="Previous page"
      >
        <Chevron direction="left" />
      </button>
      <button className={cn(s.page, page === 1 && s.active)} onClick={() => goToPage(1)}>
        1
      </button>
      {isLeftDotsDisplayed && <span className={s.dots}>...</span>}
      {pagesArr.map((pageNumber) => (
        <button
          key={pageNumber}
          className={cn(s.page, page === pageNumber && s.active)}
          onClick={() => goToPage(pageNumber)}
        >
          {pageNumber}
        </button>
      ))}
      {isRightDotsDisplayed && <span className={s.dots}>...</span>}
      <button className={cn(s.page, page === pages && s.active)} onClick={() => goToPage(pages)}>
        {pages}
      </button>
      <button
        className={s.page}
        disabled={page >= pages}
        onClick={() => goToPage(page + 1)}
        aria-label="Next page"
      >
        <Chevron direction="right" />
      </button>
    </nav>
  );
};
