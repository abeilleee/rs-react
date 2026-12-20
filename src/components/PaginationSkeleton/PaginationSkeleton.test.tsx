import { render } from '@testing-library/react';
import { PaginationSkeleton } from './PaginationSkeleton';

describe('PaginationSkeleton', () => {
  it('renders a nav element', () => {
    const { container } = render(<PaginationSkeleton />);
    expect(container.querySelector('nav')).toBeInTheDocument();
  });

  it('applies the container class to the nav', () => {
    const { container } = render(<PaginationSkeleton />);
    expect(container.querySelector('nav')).toHaveClass('container');
  });

  it('is hidden from assistive technologies', () => {
    const { container } = render(<PaginationSkeleton />);
    expect(container.querySelector('nav')).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders a skeleton span inside the nav', () => {
    const { container } = render(<PaginationSkeleton />);
    const skeleton = container.querySelector('nav span');
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveClass('skeleton');
  });

  it('renders no text content', () => {
    const { container } = render(<PaginationSkeleton />);
    expect(container.textContent?.trim()).toBe('');
  });
});
