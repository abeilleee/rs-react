import { render } from '@testing-library/react';
import { SavedLocationItemSkeleton } from './SavedLocationItemSkeleton';

describe('SavedLocationItemSkeleton', () => {
  it('renders with aria-busy and aria-live attributes', () => {
    const { container } = render(<SavedLocationItemSkeleton />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('aria-busy', 'true');
    expect(root).toHaveAttribute('aria-live', 'polite');
  });

  it('renders 2 action buttons', () => {
    const { container } = render(<SavedLocationItemSkeleton />);
    expect(container.querySelectorAll('[class*="button"]')).toHaveLength(2);
  });
});
