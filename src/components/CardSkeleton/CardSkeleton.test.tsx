import { render } from '@testing-library/react';
import { CardSkeleton } from './CardSkeleton';
import { COMPACT_LABELS_LIST, DETAILED_LABELS_LIST } from '@/components/Card/Card';

describe('CardSkeleton', () => {
  it('renders an article', () => {
    const { container } = render(<CardSkeleton />);
    expect(container.querySelector('article')).toBeInTheDocument();
  });

  it('applies card and skeleton classes', () => {
    const { container } = render(<CardSkeleton />);
    expect(container.querySelector('article')).toHaveClass('card', 'skeleton');
  });

  it('defaults to compact variant', () => {
    const { container } = render(<CardSkeleton />);
    expect(container.querySelector('article')).not.toHaveClass('detailed');
  });

  it('renders compact label rows by default', () => {
    const { container } = render(<CardSkeleton />);
    const rows = container.querySelectorAll('dl > div');
    expect(rows).toHaveLength(COMPACT_LABELS_LIST.length);
  });

  it('renders detailed label rows for detailed variant', () => {
    const { container } = render(<CardSkeleton variant="detailed" />);
    const rows = container.querySelectorAll('dl > div');
    expect(rows).toHaveLength(DETAILED_LABELS_LIST.length);
  });

  it('applies detailed class for detailed variant', () => {
    const { container } = render(<CardSkeleton variant="detailed" />);
    expect(container.querySelector('article')).toHaveClass('detailed');
  });

  it('renders no text content (skeleton only)', () => {
    const { container } = render(<CardSkeleton />);
    expect(container.textContent?.trim()).toBe('');
  });
});
