import { useEffect, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useDebounce } from '@/hooks/useDebounce';
import s from './SearchBar.module.css';

export const SearchBar = () => {
  const { search } = useSearch({ from: '/characters' });
  const [query, setQuery] = useState(search ?? '');
  const [prevSearch, setPrevSearch] = useState(search);
  const debouncedValue = useDebounce(query);
  const navigate = useNavigate();

  // Sync input value with URL when search changes externally
  if (search !== prevSearch) {
    setPrevSearch(search);
    setQuery(search ?? '');
  }

  useEffect(() => {
    if (debouncedValue !== query) {
      return;
    }

    const next = debouncedValue.trim() || undefined;

    if (next === search) {
      return;
    }

    navigate({
      to: '.',
      search: (prev) => ({
        ...prev,
        page: 1,
        search: next,
      }),
      replace: true,
    });
  }, [debouncedValue, search, navigate, query]);

  return (
    <div className={s.container}>
      <input
        className={s.input}
        type="search"
        placeholder="Search characters..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
    </div>
  );
};
