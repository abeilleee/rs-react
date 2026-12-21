import { render, screen } from '@testing-library/react';
import { NotFoundPage } from './NotFoundPage';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to, ...props }: { children: React.ReactNode; to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

describe('NotFoundPage', () => {
  it('renders the 404 code', () => {
    render(<NotFoundPage />);
    expect(screen.getByText('404')).toBeInTheDocument();
  });

  it('renders the page-not-found heading', () => {
    render(<NotFoundPage />);
    expect(screen.getByRole('heading', { level: 1, name: /page not found/iu })).toBeInTheDocument();
  });

  it('renders a link back to the main page', () => {
    render(<NotFoundPage />);
    const link = screen.getByRole('link', { name: 'Back to main' });
    expect(link).toHaveAttribute('href', '/');
  });

  it('renders the back button inside the link', () => {
    render(<NotFoundPage />);
    expect(screen.getByRole('button', { name: 'Back to main' })).toBeInTheDocument();
  });
});
