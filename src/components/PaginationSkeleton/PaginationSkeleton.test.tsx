import { render, screen } from '@testing-library/react';
import { PaginationSkeleton } from './PaginationSkeleton';

describe('PaginationSkeleton', () => {
  it('renders a nav element', () => {
    render(<PaginationSkeleton />);
    expect(screen.getByRole('navigation', { hidden: true })).toBeInTheDocument();
  });

  it('applies the container class to the nav', () => {
    render(<PaginationSkeleton />);
    expect(screen.getByRole('navigation', { hidden: true })).toHaveClass('container');
  });

  it('is hidden from assistive technologies', () => {
    render(<PaginationSkeleton />);
    expect(screen.getByRole('navigation', { hidden: true })).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders a skeleton span inside the nav', () => {
    render(<PaginationSkeleton />);
    const nav = screen.getByRole('navigation', { hidden: true });
    const skeleton = nav.firstElementChild;
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveClass('skeleton');
  });

  it('renders no text content', () => {
    render(<PaginationSkeleton />);
    expect(screen.getByRole('navigation', { hidden: true }).textContent?.trim()).toBe('');
  });
});
