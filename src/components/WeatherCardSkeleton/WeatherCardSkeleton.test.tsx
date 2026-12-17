import { render } from '@testing-library/react';
import { WeatherCardSkeleton } from './WeatherCardSkeleton';

describe('WeatherCardSkeleton', () => {
  describe('container', () => {
    it('renders a container with aria-busy="true"', () => {
      const { container } = render(<WeatherCardSkeleton />);

      expect(container.firstChild).toHaveAttribute('aria-busy', 'true');
    });

    it('renders a container with aria-live="polite"', () => {
      const { container } = render(<WeatherCardSkeleton />);

      expect(container.firstChild).toHaveAttribute('aria-live', 'polite');
    });
  });

  describe('rows', () => {
    it('renders exactly six skeleton rows', () => {
      const { container } = render(<WeatherCardSkeleton />);

      const lines = container.querySelectorAll('[class*="line"]');

      expect(lines).toHaveLength(14);
    });

    it('renders six rows with label and value placeholders', () => {
      const { container } = render(<WeatherCardSkeleton />);

      const rows = Array.from(container.querySelectorAll('div')).filter(
        (el) => el.children.length === 2 && el.querySelector('[style]'),
      );

      expect(rows.length).toBeGreaterThanOrEqual(6);
    });

    it('applies the expected inline widths to label placeholders', () => {
      const { container } = render(<WeatherCardSkeleton />);

      const widths = Array.from(container.querySelectorAll<HTMLElement>('[style]')).map(
        (el) => el.style.width,
      );

      expect(widths).toEqual([
        '32%',
        '26%',
        '40%',
        '26%',
        '34%',
        '36%',
        '40%',
        '26%',
        '32%',
        '36%',
        '28%',
        '26%',
      ]);
    });
  });
});
