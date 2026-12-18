import { useCallback } from 'react';
import { fetchCharacters } from '@/api/api';
import { useRequest } from './useRequest';

export interface SearchParams {
  page?: number;
  search?: string;
}

export const useCharacters = ({ page = 1, search }: SearchParams) => {
  const fetchFn = useCallback(
    (signal: AbortSignal) => fetchCharacters({ page, search }, signal),
    [page, search],
  );

  return useRequest({ fetchFn });
};
