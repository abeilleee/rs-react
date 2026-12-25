import { renderHook } from '@testing-library/react';
import { Theme } from '@/constants';
import { ThemeContext } from '@/context/ThemeContext';
import { useTheme } from './useTheme';

describe('useTheme', () => {
  it('returns the theme context value when inside a provider', () => {
    const value = { theme: Theme.Light, setTheme: vi.fn() };

    const { result } = renderHook(() => useTheme(), {
      wrapper: ({ children }) => (
        <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
      ),
    });

    expect(result.current).toBe(value);
  });

  it('throws when used outside a provider', () => {
    expect(() => renderHook(() => useTheme())).toThrow(
      'useTheme hook must be inside a ThemeProvider',
    );
  });

  it('returns the updated theme when the provider value changes', () => {
    const setTheme = vi.fn();
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemeContext.Provider value={{ theme: Theme.Dark, setTheme }}>
        {children}
      </ThemeContext.Provider>
    );

    const { result } = renderHook(() => useTheme(), { wrapper });

    expect(result.current.theme).toBe(Theme.Dark);
    expect(result.current.setTheme).toBe(setTheme);
  });
});
