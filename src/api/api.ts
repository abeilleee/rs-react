import { type Product } from '@/types';
import { HttpError } from './HttpError';

export const BASE_URL = 'https://fakestoreapi.com/products';

const fetchData = async <T>(url: string | URL, signal?: AbortSignal): Promise<T> => {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new HttpError(response.status);
  }

  const data = (await response.json()) as T;

  return data;
};

export const fetchProducts = async (signal?: AbortSignal) => {
  const url = new URL(BASE_URL);
  const data = await fetchData<Product[]>(url, signal);

  return data;
};
