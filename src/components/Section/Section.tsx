import type { ReactNode } from 'react';
import s from './Section.module.css';

interface Props {
  title?: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}

export const Section = ({ title, children, className, action }: Props) => {
  return (
    <section className={`${s.section} ${className ?? ''}`}>
      <div className={s.header}>
        {title && <h2 className={s.title}>{title}</h2>}
        {action && <div className={s.action}>{action}</div>}
      </div>
      <div className={s.content}>{children}</div>
    </section>
  );
};
