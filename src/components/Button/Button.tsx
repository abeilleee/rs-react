import type { ButtonHTMLAttributes, ReactNode } from 'react';
import s from './Button.module.css';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children?: ReactNode;
};

export const Button = ({ children, className, ...rest }: Props) => {
  return (
    <button className={`${s.button} ${className ?? ''}`.trim()} {...rest}>
      {children}
    </button>
  );
};
