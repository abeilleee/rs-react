import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';

describe('Footer', () => {
  it('renders a footer element', () => {
    render(<Footer />);
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('renders the year', () => {
    render(<Footer />);
    expect(screen.getByText('2026')).toBeInTheDocument();
  });

  it('renders a link to the author GitHub', () => {
    render(<Footer />);
    const link = screen.getByRole('link', { name: 'Author github link' });
    expect(link).toHaveAttribute('href', 'https://github.com/abeilleee');
  });

  it('opens the link in a new tab', () => {
    render(<Footer />);
    const link = screen.getByRole('link', { name: 'Author github link' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders the GitHub logo with alt text', () => {
    render(<Footer />);
    expect(screen.getByAltText('Author github link')).toBeInTheDocument();
  });
});
