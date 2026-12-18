import { useCallback } from 'react';
import { fetchCharacter } from '@/api/api';
import { useRequest } from './useRequest';

interface Props {
  id: number;
}

export const useCharacter = ({ id }: Props) => {
  const fetchFn = useCallback((signal: AbortSignal) => fetchCharacter(id, signal), [id]);

  return useRequest({ fetchFn });
};
