import gh from '@/assets/gh.svg';
import s from './Footer.module.css';

export const Footer = () => {
  return (
    <footer className={s.footer}>
      <p>2026</p>
      <a href="https://github.com/abeilleee" target="_blank" rel="noopener noreferrer">
        <img className={s.logo} alt="Author github link" src={gh} />
      </a>
    </footer>
  );
};
