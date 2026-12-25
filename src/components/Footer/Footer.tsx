import ghLight from '@/assets/gh-light.svg';
import gh from '@/assets/gh.svg';
import { Theme } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import s from './Footer.module.css';

export const Footer = () => {
  const { theme } = useTheme();
  const icon = theme === Theme.Light ? gh : ghLight;

  return (
    <footer className={s.footer}>
      <p>2026</p>
      <a href="https://github.com/abeilleee" target="_blank" rel="noopener noreferrer">
        <img className={s.logo} alt="Author github link" src={icon} />
      </a>
    </footer>
  );
};
