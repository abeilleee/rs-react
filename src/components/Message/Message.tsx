import type { ReactNode } from 'react';
import s from './Message.module.css';

type MessageVariant = 'info' | 'error';

interface Props {
  variant: MessageVariant;
  children: ReactNode;
}

export const Message = ({ variant, children }: Props) => {
  return (
    <div className={`${s.message} ${s[variant]}`}>
      <p className={s.text}>{children}</p>
    </div>
  );
};
