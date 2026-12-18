import s from './Badge.module.css';

export type BadgeVariant = 'success' | 'danger' | 'neutral';

interface Props {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export const Badge = ({ variant, children, className }: Props) => {
  return <span className={`${s.badge} ${s[variant]} ${className}`}>{children}</span>;
};
