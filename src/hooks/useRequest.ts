import { useEffect, useState } from 'react';
import { HttpError } from '@/api/HttpError';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { HTTP_STATUS } from '@/constants';

export type State<T> =
  | { status: 'empty' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };

interface UseRequestProps<T> {
  fetchFn: (signal: AbortSignal) => Promise<T>;
}

export const useRequest = <T>({ fetchFn }: UseRequestProps<T>) => {
  const [state, setState] = useState<State<T>>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const getData = async () => {
      setState({ status: 'loading' });

      try {
        const data = await fetchFn(signal);

        if (signal.aborted) {
          return;
        }

        setState({ status: 'success', data });
      } catch (error) {
        if (signal.aborted) {
          return;
        }

        if (error instanceof HttpError && error.status === HTTP_STATUS.NOT_FOUND) {
          setState({ status: 'empty' });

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
  }, [fetchFn]);

  return { state };
};
