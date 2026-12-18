import { useEffect } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Catalog } from '@/components/Catalog';
import { SearchBar } from '@/components/SearchBar';
import { Pagination } from '@/components/Pagination';
import { useCharacters } from '@/hooks/useCharacters';
import s from './MainPage.module.css';

export const MainPage = () => {
  const { page, search } = useSearch({ from: '/' });
  const navigate = useNavigate({ from: '/' });
  const { state } = useCharacters({ page: page ?? 1, search });
  const showPagination = state.status === 'success' || state.status === 'loading';

  useEffect(() => {
    if (page === undefined) {
      navigate({
        search: (prev) => ({ ...prev, page: 1 }),
        replace: true,
      });
    }
  }, [navigate, page]);

  return (
    <div className={s.container}>
      <SearchBar />
      {showPagination && <Pagination />}
      <Catalog state={state} />
      {showPagination && <Pagination />}
    </div>
  );
};
