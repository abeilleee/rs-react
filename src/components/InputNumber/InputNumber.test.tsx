import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InputNumber, MINUS, PLUS } from './InputNumber';

const setup = (value = 1) => {
  const onIncrement = vi.fn();
  const onDecrement = vi.fn();

  render(<InputNumber value={value} onIncrement={onIncrement} onDecrement={onDecrement} />);

  return { onIncrement, onDecrement };
};

describe('InputNumber', () => {
  it('renders the current value', () => {
    setup(5);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('calls onIncrement when the plus button is clicked', async () => {
    const { onIncrement } = setup(1);

    await userEvent.click(screen.getByRole('button', { name: PLUS }));

    expect(onIncrement).toHaveBeenCalledTimes(1);
  });

  it('calls onDecrement when the minus button is clicked', async () => {
    const { onDecrement } = setup(1);

    await userEvent.click(screen.getByRole('button', { name: MINUS }));

    expect(onDecrement).toHaveBeenCalledTimes(1);
  });

  it('disables the minus button when the value is 0', () => {
    setup(0);
    expect(screen.getByRole('button', { name: MINUS })).toBeDisabled();
  });

  it('does not disable the minus button when the value is greater than 0', () => {
    setup(1);
    expect(screen.getByRole('button', { name: MINUS })).toBeEnabled();
  });

  it('disables the plus button when the value is 999', () => {
    setup(999);
    expect(screen.getByRole('button', { name: PLUS })).toBeDisabled();
  });

  it('does not disable the plus button when the value is less than 999', () => {
    setup(998);
    expect(screen.getByRole('button', { name: PLUS })).toBeEnabled();
  });
});
