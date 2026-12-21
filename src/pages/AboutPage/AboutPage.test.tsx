import { render, screen } from '@testing-library/react';
import { AboutPage } from './AboutPage';

describe('AboutPage', () => {
  it('renders the author text', () => {
    render(<AboutPage />);
    expect(screen.getByText(/abeilleee/iu)).toBeInTheDocument();
  });

  it('renders the course text', () => {
    render(<AboutPage />);
    expect(screen.getByText(/REACT2026Q4/iu)).toBeInTheDocument();
  });

  it('renders a link to the author GitHub', () => {
    render(<AboutPage />);
    const link = screen.getByRole('link', { name: 'abeilleee' });
    expect(link).toHaveAttribute('href', 'https://github.com/abeilleee');
  });

  it('renders a link to the RS School React course', () => {
    render(<AboutPage />);
    const link = screen.getByRole('link', { name: 'REACT2026Q4' });
    expect(link).toHaveAttribute('href', 'https://rs.school/courses/reactjs');
  });

  it('opens both links in a new tab', () => {
    render(<AboutPage />);
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(2);

    for (const link of links) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('renders the author and course links', () => {
    render(<AboutPage />);
    expect(screen.getByRole('link', { name: 'abeilleee' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'REACT2026Q4' })).toBeInTheDocument();
  });
});
