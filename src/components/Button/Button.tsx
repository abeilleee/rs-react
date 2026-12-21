import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';
import s from './Button.module.css';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children?: ReactNode;
};

export const Button = ({ children, className, ...rest }: Props) => {
  return (
    <button className={cn(s.button, className)} {...rest}>
      {children}
    </button>
  );
};
