import { cn } from '@/utils/cn';
import s from './Loader.module.css';

interface Props {
  text?: string;
}

export const Loader = ({ text = 'Loading' }: Props) => {
  return (
    <div className={s.loader}>
      <span className={cn(s.text, s.pulse)}>{text}</span>
      <span className={s.dots} aria-hidden="true" data-testid="loader-dots">
        <span className={s.dot} data-testid="loader-dot" />
        <span className={s.dot} data-testid="loader-dot" />
        <span className={s.dot} data-testid="loader-dot" />
      </span>
    </div>
  );
};
