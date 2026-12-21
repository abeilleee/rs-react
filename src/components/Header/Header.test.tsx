import { render, screen } from '@testing-library/react';
import { Header } from './Header';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to, ...props }: { children: React.ReactNode; to: string }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

describe('Header', () => {
  it('renders a header element', () => {
    render(<Header />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('renders the app title as a link to the root', () => {
    render(<Header />);
    const titleLink = screen.getByRole('link', { name: 'Rick & Morty Characters' });
    expect(titleLink).toHaveAttribute('href', '/');
  });

  it('renders the app title as an h1', () => {
    render(<Header />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Rick & Morty Characters' }),
    ).toBeInTheDocument();
  });

  it('renders a navigation element', () => {
    render(<Header />);
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });

  it('renders a Catalog link to the root', () => {
    render(<Header />);
    const catalogLink = screen.getByRole('link', { name: 'Catalog' });
    expect(catalogLink).toHaveAttribute('href', '/');
  });

  it('renders an About link to /about', () => {
    render(<Header />);
    const aboutLink = screen.getByRole('link', { name: 'About' });
    expect(aboutLink).toHaveAttribute('href', '/about');
  });

  it('renders Catalog and About buttons inside links', () => {
    render(<Header />);
    expect(screen.getByRole('button', { name: 'Catalog' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'About' })).toBeInTheDocument();
  });
});
