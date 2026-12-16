import { Link } from '@tanstack/react-router';
import { Button } from '@/components/Button';
import s from './NotFoundPage.module.css';

export const NotFoundPage = () => {
  return (
    <div className={s.container}>
      NOT FOUND
      <Link to="/">
        <Button>Back to main</Button>
      </Link>
    </div>
  );
};
