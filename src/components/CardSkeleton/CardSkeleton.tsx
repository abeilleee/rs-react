import {
  COMPACT_LABELS_LIST,
  DETAILED_LABELS_LIST,
  type CardVariant,
} from '@/components/Card/Card';
import { cn } from '@/utils/cn';
import s from '@/components/Card/Card.module.css';
import sk from './CardSkeleton.module.css';

interface Props {
  variant?: CardVariant;
}

export const CardSkeleton = ({ variant = 'compact' }: Props) => {
  const isDetailed = variant === 'detailed';
  const rows = isDetailed ? DETAILED_LABELS_LIST : COMPACT_LABELS_LIST;

  return (
    <article className={cn(s.card, isDetailed && s.detailed, sk.skeleton)}>
      <div className={cn(s.box, sk.box)} />
      <div className={s.body}>
        <div className={cn(sk.line, sk.name, isDetailed && sk['name-detailed'])} />
        <dl className={s.details}>
          {rows.map((label) => (
            <div className={cn(s.row, sk.row)} key={label}>
              <dt className={s.label}>
                <div className={cn(sk.line, sk.label)} />
              </dt>
              <dd className={s.value}>
                <div className={cn(sk.line, sk.value)} />
              </dd>
            </div>
          ))}
        </dl>
        {isDetailed && <div className={cn(sk.line, sk.created)} />}
      </div>
    </article>
  );
};
