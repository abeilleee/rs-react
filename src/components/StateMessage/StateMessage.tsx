import s from './StateMessage.module.css';

interface Props {
  message: string;
  variant?: 'placeholder' | 'error';
  className?: string;
}

export const StateMessage = ({ message, variant = 'placeholder', className }: Props) => (
  <div
    className={[s.root, s[variant], className].filter(Boolean).join(' ')}
    role={variant === 'error' ? 'alert' : undefined}
  >
    <p className={s.message}>{message}</p>
  </div>
);
