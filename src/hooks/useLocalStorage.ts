import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

export const KEY = 'abeilleee:saved-locations';

interface Options<T> {
  initialValue: T;
  key?: string;
}

export const useLocalStorage = <T>({
  initialValue,
  key = KEY,
}: Options<T>): [T, Dispatch<SetStateAction<T>>] => {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) {
        return initialValue;
      }
      return JSON.parse(raw) as T;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore
    }
  }, [value, key]);

  return [value, setValue];
};
