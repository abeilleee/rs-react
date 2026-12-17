import s from './SavedLocationItemSkeleton.module.css';

const DETAIL_ROWS = 4;
const ACTION_BUTTONS = 2;

export const SavedLocationItemSkeleton = () => (
  <div className={`card ${s.container}`} aria-busy="true" aria-live="polite">
    <div className={s.head}>
      <div className={s.titleBlock}>
        <div className={`${s.line} ${s.name}`} />
        <div className={`${s.line} ${s.updated}`} />
      </div>
      <div className={`${s.line} ${s.temp}`} />
      <div className={s.actions}>
        {Array.from({ length: ACTION_BUTTONS }, (_, i) => (
          <div key={i} className={`${s.line} ${s.button}`} />
        ))}
      </div>
    </div>
    <div className={s.details}>
      {Array.from({ length: DETAIL_ROWS }, (_, i) => (
        <div key={i} className={`${s.line} ${s.detail}`} />
      ))}
    </div>
  </div>
);
