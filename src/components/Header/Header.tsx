import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import s from './Header.module.css';

export const Header = () => {
  return (
    <div className={s.header}>
      <h1 className={s.title}>MINI shop</h1>
      <ThemeSwitcher />
    </div>
  );
};
