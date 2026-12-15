import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';

describe('Footer', () => {
  it('renders a footer element', () => {
    render(<Footer />);
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('renders the year text', () => {
    render(<Footer />);
    expect(screen.getByText('2026')).toBeInTheDocument();
  });

  it('renders a link to the author github', () => {
    render(<Footer />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', 'https://github.com/abeilleee');
  });
});
