import { type CharacterDto, type CharactersResponseDto } from '@/types';
import { HttpError } from './HttpError';

export const BASE_URL = 'https://rickandmortyapi.com/api/character';

const fetchData = async <T>(url: string | URL, signal?: AbortSignal): Promise<T> => {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new HttpError(response.status);
  }

  const data = (await response.json()) as T;

  return data;
};

export const fetchCharacters = async (
  { page = 1, search }: { page?: number; search?: string },
  signal?: AbortSignal,
) => {
  const url = new URL(BASE_URL);
  url.searchParams.set('page', String(page));

  if (search) {
    url.searchParams.set('name', search);
  }

  const data = await fetchData<CharactersResponseDto>(url, signal);

  return data;
};

export const fetchCharacter = async (id: number, signal?: AbortSignal) => {
  const url = `${BASE_URL}/${id}`;
  const data = await fetchData<CharacterDto>(url, signal);

  return data;
};
