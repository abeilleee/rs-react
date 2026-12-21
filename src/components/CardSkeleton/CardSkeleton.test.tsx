import { render, screen } from '@testing-library/react';
import { CardSkeleton } from './CardSkeleton';
import { COMPACT_LABELS_LIST, DETAILED_LABELS_LIST } from '@/components/Card/Card';

describe('CardSkeleton', () => {
  it('renders an article', () => {
    render(<CardSkeleton />);
    expect(screen.getByRole('article')).toBeInTheDocument();
  });

  it('applies card and skeleton classes', () => {
    render(<CardSkeleton />);
    expect(screen.getByRole('article')).toHaveClass('card', 'skeleton');
  });

  it('defaults to compact variant', () => {
    render(<CardSkeleton />);
    expect(screen.getByRole('article')).not.toHaveClass('detailed');
  });

  it('renders compact label rows by default', () => {
    render(<CardSkeleton />);
    expect(screen.getAllByRole('term')).toHaveLength(COMPACT_LABELS_LIST.length);
  });

  it('renders detailed label rows for detailed variant', () => {
    render(<CardSkeleton variant="detailed" />);
    expect(screen.getAllByRole('term')).toHaveLength(DETAILED_LABELS_LIST.length);
  });

  it('applies detailed class for detailed variant', () => {
    render(<CardSkeleton variant="detailed" />);
    expect(screen.getByRole('article')).toHaveClass('detailed');
  });

  it('renders no text content (skeleton only)', () => {
    render(<CardSkeleton />);
    expect(screen.getByRole('article').textContent?.trim()).toBe('');
  });
});
