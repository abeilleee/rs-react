import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';
import s from './Button.module.css';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children?: ReactNode;
  icon?: ReactNode;
};

export const Button = ({ children, className, icon, ...rest }: Props) => {
  return (
    <button className={cn(s.button, className)} {...rest}>
      {icon && <div className={s.icon}>{icon}</div>}
      {children}
    </button>
  );
};
