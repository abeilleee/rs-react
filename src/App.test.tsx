import { render, screen } from '@testing-library/react';
import { App } from './App';

vi.mock('@/components/Header', () => ({
  Header: () => <header data-testid="header" />,
}));

vi.mock('@/components/Catalog', () => ({
  Catalog: () => <div data-testid="catalog" />,
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer data-testid="footer" />,
}));

describe('App', () => {
  it('renders the header', () => {
    render(<App />);
    expect(screen.getByTestId('header')).toBeInTheDocument();
  });

  it('renders the catalog inside main', () => {
    render(<App />);

    const main = screen.getByRole('main');

    expect(main).toContainElement(screen.getByTestId('catalog'));
  });

  it('renders the footer', () => {
    render(<App />);
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });

  it('renders header, main, and footer in the layout', () => {
    render(<App />);

    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });
});
