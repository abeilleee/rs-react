import { Button } from '@/components/Button';
import s from './Header.module.css';

export const Header = () => {
  return (
    <header className={s.header}>
      <h1 className={s.title}>Rick & Morty Characters</h1>
      <Button onClick={() => {}}>About</Button>
    </header>
  );
};
