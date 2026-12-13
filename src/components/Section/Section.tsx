import type { ReactNode } from 'react';
import s from './Section.module.css';

interface Props {
  title?: string;
  children: ReactNode;
  className?: string;
}

export const Section = ({ title, children, className }: Props) => {
  return (
    <section className={`${s.section} ${className ?? ''}`}>
      {title && <h2 className={s.title}>{title}</h2>}
      <div className={s.content}>{children}</div>
    </section>
  );
};
