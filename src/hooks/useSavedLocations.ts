import { useCallback, useEffect, useReducer } from 'react';
import { savedLocationsReducer } from '@/reducers/savedLocationsReducer';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { parseSavedLocations } from '@/utils/parseSavedLocations';
import type { SavedLocation, Weather } from '@/types';

export const useSavedLocations = () => {
  const [stored, setStored] = useLocalStorage<SavedLocation[]>({ initialValue: [] });
  const initialArg = parseSavedLocations(stored);
  const [state, dispatch] = useReducer(savedLocationsReducer, initialArg);

  const add = useCallback((payload: Omit<SavedLocation, 'status' | 'id' | 'error'>) => {
    dispatch({ type: 'ADD', payload: { ...payload, id: crypto.randomUUID() } });
  }, []);

  const remove = useCallback((payload: { id: string }) => {
    dispatch({ type: 'REMOVE', payload });
  }, []);

  const clear = useCallback(() => {
    dispatch({ type: 'CLEAR_ALL' });
  }, []);

  const refetch = useCallback((payload: { id: string }) => {
    dispatch({ type: 'FETCH_START', payload });
  }, []);

  const onFetchSuccess = useCallback((payload: { id: string; weather: Weather }) => {
    dispatch({ type: 'FETCH_SUCCESS', payload });
  }, []);

  const onFetchError = useCallback((payload: { id: string; error: string }) => {
    dispatch({ type: 'FETCH_ERROR', payload });
  }, []);

  useEffect(() => setStored(state), [state, setStored]);

  return { add, remove, clear, refetch, onFetchSuccess, onFetchError, locations: state };
};
