import s from '@/components/Pagination/Pagination.module.css';
import sk from './PaginationSkeleton.module.css';

export const PaginationSkeleton = () => {
  return (
    <nav className={s.container} aria-hidden="true">
      <span className={sk.skeleton} />
    </nav>
  );
};
