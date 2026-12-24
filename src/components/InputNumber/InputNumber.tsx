import s from './InputNumber.module.css';

interface Props {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
}

export const InputNumber = ({ value, onIncrement, onDecrement }: Props) => {
  return (
    <div className={s.container}>
      <button type="button" className={s.btn} onClick={onDecrement} disabled={value === 0}>
        {'\u2212'}
      </button>
      <span className={s.value}>{value}</span>
      <button type="button" className={s.btn} onClick={onIncrement} disabled={value >= 999}>
        {'\u002B'}
      </button>
    </div>
  );
};
