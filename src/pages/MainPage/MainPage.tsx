import { useSearch } from '@tanstack/react-router';
import { Catalog } from '@/components/Catalog';
import { SearchBar } from '@/components/SearchBar';
import { Pagination } from '@/components/Pagination';
import { useCharacters } from '@/hooks/useCharacters';
import s from './MainPage.module.css';

export const MainPage = () => {
  const { page, search } = useSearch({ from: '/' });
  const { state } = useCharacters({ page: page ?? 1, search });
  const isLoading = state.status === 'loading';
  const showPagination = state.status === 'success' || isLoading;
  const pages = state.status === 'success' ? state.data.info.pages : undefined;

  return (
    <div className={s.container}>
      <SearchBar />
      {showPagination && <Pagination pages={pages} loading={isLoading} />}
      <Catalog state={state} />
      {showPagination && <Pagination pages={pages} loading={isLoading} />}
    </div>
  );
};
