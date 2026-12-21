import { Link } from '@tanstack/react-router';
import { Button } from '@/components/Button';
import s from './Header.module.css';

const nav = [
  { path: '/', text: 'Catalog' },
  { path: '/about', text: 'About' },
] as const;

export const Header = () => {
  return (
    <header className={s.header}>
      <Link to="/">
        <h1 className={s.title}>Rick & Morty Characters</h1>
      </Link>
      <nav className={s.nav}>
        {nav.map(({ path, text }) => (
          <Link key={path} to={path} className={s.link}>
            <Button>{text}</Button>
          </Link>
        ))}
      </nav>
    </header>
  );
};
