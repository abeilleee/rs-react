import { useEffect, useState } from 'react';
import { fetchProducts } from '@/api/api';
import type { Product } from '@/types';
import { getErrorMessage } from '@/utils/getErrorMessage';

export type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: Product[] };

export const useFetchProducts = () => {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const getData = async () => {
      setState({ status: 'loading' });

      try {
        const data = await fetchProducts(signal);

        if (signal.aborted) {
          return;
        }

        setState({ status: 'success', data });
      } catch (error) {
        if (signal.aborted) {
          return;
        }

        const errMsg = getErrorMessage(error);

        if (!errMsg) {
          return;
        }

        setState({ status: 'error', message: errMsg });
      }
    };

    getData();

    return () => controller.abort();
  }, []);

  return { state };
};
