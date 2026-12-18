import s from '@/components/Card/Card.module.css';
import sk from './CardSkeleton.module.css';

const ROWS = ['Species', 'Gender', 'Origin', 'Location'] as const;

export const CardSkeleton = () => {
  return (
    <article className={`${s.card} ${sk.skeleton}`}>
      <div className={`${s.box} ${sk.box}`} />
      <div className={s.body}>
        <div className={`${sk.line} ${sk.name}`} />
        <dl className={s.details}>
          {ROWS.map((label) => (
            <div className={`${s.row} ${sk.row}`} key={label}>
              <dt className={s.label}>
                <div className={`${sk.line} ${sk.label}`} />
              </dt>
              <dd className={s.value}>
                <div className={`${sk.line} ${sk.value}`} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
};
