import { ErrorTriggerButton } from '@/components/ErrorTriggerButton';
import s from './Header.module.css';

export const Header = () => {
  return (
    <header className={s.header}>
      <h1 className={s.title}>Weather Dashboard</h1>
      <ErrorTriggerButton />
    </header>
  );
};
