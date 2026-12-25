import { Theme } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import { MoonIcon } from '@/icons/moon.icon';
import { SunIcon } from '@/icons/sun.icon';
import { cn } from '@/utils/cn';
import s from './ThemeSwitcher.module.css';

export const ThemeSwitcher = () => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === Theme.Dark;

  const handleToggle = () => {
    setTheme(isDark ? Theme.Light : Theme.Dark);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Theme"
      className={s.switcher}
      data-theme={theme}
      onClick={handleToggle}
    >
      <span className={cn(s.icon, s.sun)} aria-hidden="true">
        <SunIcon />
      </span>
      <span className={cn(s.icon, s.moon)} aria-hidden="true">
        <MoonIcon />
      </span>
      <span className={s.thumb} aria-hidden="true" />
    </button>
  );
};
