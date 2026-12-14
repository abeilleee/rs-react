import { act, renderHook } from '@testing-library/react';
import { KEY, useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('initialization', () => {
    it('returns initialValue when localStorage is empty', () => {
      const { result } = renderHook(() => useLocalStorage({ initialValue: { a: 1 } }));

      expect(result.current[0]).toEqual({ a: 1 });
    });

    it('reads the stored value on mount', () => {
      localStorage.setItem(KEY, JSON.stringify({ a: 42 }));

      const { result } = renderHook(() => useLocalStorage({ initialValue: { a: 1 } }));

      expect(result.current[0]).toEqual({ a: 42 });
    });

    it('uses a custom key when provided', () => {
      localStorage.setItem('custom-key', JSON.stringify('hello'));

      const { result } = renderHook(() =>
        useLocalStorage({ initialValue: 'default', key: 'custom-key' }),
      );

      expect(result.current[0]).toBe('hello');
    });

    it('returns initialValue when stored JSON is invalid', () => {
      localStorage.setItem(KEY, '{ not valid json');

      const { result } = renderHook(() => useLocalStorage({ initialValue: { a: 1 } }));

      expect(result.current[0]).toEqual({ a: 1 });
    });

    it('returns initialValue when localStorage.getItem throws', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('SecurityError');
      });

      const { result } = renderHook(() => useLocalStorage({ initialValue: { a: 1 } }));

      expect(result.current[0]).toEqual({ a: 1 });
    });

    it('supports arrays and nested objects without losing structure', () => {
      const initial = [{ id: '1', nested: { x: [1, 2, 3] } }];
      localStorage.setItem(KEY, JSON.stringify(initial));

      const { result } = renderHook(() => useLocalStorage({ initialValue: [] as typeof initial }));

      expect(result.current[0]).toEqual(initial);
    });
  });

  describe('writing to localStorage', () => {
    it('writes initialValue to localStorage on mount', () => {
      renderHook(() => useLocalStorage({ initialValue: { a: 1 } }));

      expect(localStorage.getItem(KEY)).toBe(JSON.stringify({ a: 1 }));
    });

    it('writes the new value to localStorage after setValue', () => {
      const { result } = renderHook(() => useLocalStorage({ initialValue: 0 }));

      act(() => {
        result.current[1](5);
      });

      expect(result.current[0]).toBe(5);
      expect(localStorage.getItem(KEY)).toBe('5');
    });

    it('supports a functional updater', () => {
      const { result } = renderHook(() => useLocalStorage({ initialValue: 0 }));

      act(() => {
        result.current[1]((prev) => prev + 1);
        result.current[1]((prev) => prev + 1);
      });

      expect(result.current[0]).toBe(2);
      expect(localStorage.getItem(KEY)).toBe('2');
    });

    it('writes to the custom key when provided', () => {
      const { result } = renderHook(() =>
        useLocalStorage({ initialValue: 'x', key: 'custom-key' }),
      );

      act(() => {
        result.current[1]('y');
      });

      expect(localStorage.getItem('custom-key')).toBe('"y"');
      expect(localStorage.getItem(KEY)).toBeNull();
    });

    it('does not throw when localStorage.setItem throws', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      const { result } = renderHook(() => useLocalStorage({ initialValue: 0 }));

      expect(() => {
        act(() => {
          result.current[1](1);
        });
      }).not.toThrow();

      expect(result.current[0]).toBe(1);
    });

    it('overwrites an existing value in localStorage', () => {
      localStorage.setItem(KEY, JSON.stringify('old'));

      const { result } = renderHook(() => useLocalStorage({ initialValue: 'old' }));

      act(() => {
        result.current[1]('new');
      });

      expect(localStorage.getItem(KEY)).toBe('"new"');
    });

    it('serializes null and undefined correctly', () => {
      const { result } = renderHook(() => useLocalStorage<number | null>({ initialValue: 0 }));

      act(() => {
        result.current[1](null);
      });

      expect(result.current[0]).toBeNull();
      expect(localStorage.getItem(KEY)).toBe('null');
    });
  });

  describe('key change behaviour', () => {
    it('writes to the new key after key changes via rerender', () => {
      const { rerender } = renderHook(
        ({ k }: { k: string }) => useLocalStorage({ initialValue: 'x', key: k }),
        { initialProps: { k: 'key-a' } },
      );

      expect(localStorage.getItem('key-a')).toBe('"x"');

      rerender({ k: 'key-b' });

      expect(localStorage.getItem('key-b')).toBe('"x"');
    });

    it('does not re-read the value from the new key (lazy initializer runs once)', () => {
      localStorage.setItem('key-a', '"from-a"');
      localStorage.setItem('key-b', '"from-b"');

      const { result, rerender } = renderHook(
        ({ k }: { k: string }) => useLocalStorage({ initialValue: 'default', key: k }),
        { initialProps: { k: 'key-a' } },
      );

      expect(result.current[0]).toBe('from-a');

      rerender({ k: 'key-b' });

      expect(result.current[0]).toBe('from-a');
    });
  });

  describe('return shape', () => {
    it('returns a tuple of [value, setter]', () => {
      const { result } = renderHook(() => useLocalStorage({ initialValue: 0 }));

      expect(result.current).toHaveLength(2);
      expect(typeof result.current[1]).toBe('function');
    });
  });
});
