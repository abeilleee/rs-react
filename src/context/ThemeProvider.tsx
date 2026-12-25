import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { Theme } from '@/constants';
import { getTheme, setTheme } from '@/utils/themeStorage';
import { ThemeContext } from './ThemeContext';

type Props = { children: ReactNode };

export const ThemeProvider = ({ children }: Props) => {
  const [currentTheme, setCurrentTheme] = useState<Theme>(() => getTheme());

  const handleSetTheme = useCallback((theme: Theme) => {
    setTheme(theme);
    setCurrentTheme(theme);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = currentTheme;
  }, [currentTheme]);

  return (
    <ThemeContext.Provider value={{ theme: currentTheme, setTheme: handleSetTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
