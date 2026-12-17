import type { Units } from '@/types';
import s from './UnitsSelector.module.css';

interface Props {
  value: Units;
  onChange: (units: Units) => void;
}

export const UnitsSelector = ({ value, onChange }: Props) => {
  return (
    <fieldset className={s.group}>
      <label>
        <input
          type="radio"
          name="units"
          value="metric"
          checked={value === 'metric'}
          onChange={() => onChange('metric')}
        />
        <span className={s.dot} />
        metric <span className={s.hint}>(°C)</span>
      </label>
      <label>
        <input
          type="radio"
          name="units"
          value="imperial"
          checked={value === 'imperial'}
          onChange={() => onChange('imperial')}
        />
        <span className={s.dot} />
        imperial <span className={s.hint}>(°F)</span>
      </label>
    </fieldset>
  );
};
