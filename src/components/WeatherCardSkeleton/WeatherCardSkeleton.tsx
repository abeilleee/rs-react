import s from './WeatherCardSkeleton.module.css';

const ROWS = [
  { label: '32%', value: '26%' },
  { label: '40%', value: '26%' },
  { label: '34%', value: '36%' },
  { label: '40%', value: '26%' },
  { label: '32%', value: '36%' },
  { label: '28%', value: '26%' },
];

export const WeatherCardSkeleton = () => (
  <div className={`card ${s.container}`} aria-busy="true" aria-live="polite">
    <div className={`${s.line} ${s.city}`} />
    <div className={s.list}>
      {ROWS.map((row, i) => (
        <div key={i} className={s.row}>
          <div className={`${s.line} ${s.label}`} style={{ width: row.label }} />
          <div className={`${s.line} ${s.value}`} style={{ width: row.value }} />
        </div>
      ))}
    </div>
    <div className={s.button}>
      <div className={`${s.line} ${s.buttonInner}`} />
    </div>
  </div>
);
