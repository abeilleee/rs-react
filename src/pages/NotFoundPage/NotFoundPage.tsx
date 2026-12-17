import { Link } from '@tanstack/react-router';
import { Button } from '@/components/Button';
import s from './NotFoundPage.module.css';

export const NotFoundPage = () => {
  return (
    <div className={s.container}>
      <div className={s.code}>404</div>
      <h1 className={s.title}>Oops... Page not found</h1>
      <Link to="/">
        <Button>Back to main</Button>
      </Link>
    </div>
  );
};
