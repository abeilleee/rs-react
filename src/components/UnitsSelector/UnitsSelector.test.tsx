import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UnitsSelector } from './UnitsSelector';

const setup = (value: 'metric' | 'imperial' = 'metric') => {
  const onChange = vi.fn<(units: 'metric' | 'imperial') => void>();
  const user = userEvent.setup();

  const { rerender } = render(<UnitsSelector value={value} onChange={onChange} />);

  const metricRadio = screen.getByRole('radio', { name: /metric/iu });
  const imperialRadio = screen.getByRole('radio', { name: /imperial/iu });

  return { onChange, user, metricRadio, imperialRadio, rerender };
};

describe('UnitsSelector', () => {
  describe('rendering', () => {
    it('renders a fieldset with a group role', () => {
      setup();

      expect(screen.getByRole('group')).toBeInTheDocument();
    });

    it('renders two radio inputs', () => {
      setup();

      expect(screen.getAllByRole('radio')).toHaveLength(2);
    });

    it('renders the metric option with its hint', () => {
      setup();

      expect(screen.getByRole('radio', { name: /metric/iu })).toBeInTheDocument();
      expect(screen.getByText('(°C)')).toBeInTheDocument();
    });

    it('renders the imperial option with its hint', () => {
      setup();

      expect(screen.getByRole('radio', { name: /imperial/iu })).toBeInTheDocument();
      expect(screen.getByText('(°F)')).toBeInTheDocument();
    });

    it('gives both radios the same name so they form a group', () => {
      const { metricRadio, imperialRadio } = setup();

      expect(metricRadio).toHaveAttribute('name', 'units');
      expect(imperialRadio).toHaveAttribute('name', 'units');
    });

    it('sets the correct value attribute on each radio', () => {
      const { metricRadio, imperialRadio } = setup();

      expect(metricRadio).toHaveAttribute('value', 'metric');
      expect(imperialRadio).toHaveAttribute('value', 'imperial');
    });
  });

  describe('checked state', () => {
    it('checks the metric radio when value is "metric"', () => {
      const { metricRadio, imperialRadio } = setup('metric');

      expect(metricRadio).toBeChecked();
      expect(imperialRadio).not.toBeChecked();
    });

    it('checks the imperial radio when value is "imperial"', () => {
      const { metricRadio, imperialRadio } = setup('imperial');

      expect(imperialRadio).toBeChecked();
      expect(metricRadio).not.toBeChecked();
    });

    it('reflects a value change on rerender', () => {
      const { metricRadio, imperialRadio, rerender } = setup('metric');

      expect(metricRadio).toBeChecked();

      rerender(<UnitsSelector value="imperial" onChange={vi.fn()} />);

      expect(imperialRadio).toBeChecked();
      expect(metricRadio).not.toBeChecked();
    });
  });

  describe('onChange', () => {
    it('calls onChange with "imperial" when the imperial radio is clicked', async () => {
      const { user, imperialRadio, onChange } = setup('metric');

      await user.click(imperialRadio);

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith('imperial');
    });

    it('calls onChange with "metric" when the metric radio is clicked', async () => {
      const { user, metricRadio, onChange } = setup('imperial');

      await user.click(metricRadio);

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith('metric');
    });

    it('calls onChange when clicking the label text of the imperial option', async () => {
      const { user, onChange } = setup('metric');

      await user.click(screen.getByText(/imperial/iu));

      expect(onChange).toHaveBeenCalledWith('imperial');
    });

    it('does not call onChange for an already selected option', async () => {
      const { user, metricRadio, onChange } = setup('metric');

      await user.click(metricRadio);

      expect(onChange).not.toHaveBeenCalled();
    });
  });
});
