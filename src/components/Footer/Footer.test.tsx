import { render, screen } from '@testing-library/react';
import { Theme } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import { Footer } from './Footer';

vi.mock('@/hooks/useTheme', () => ({
  useTheme: vi.fn(),
}));

vi.mock('@/assets/gh.svg', () => ({ default: 'gh.svg' }));
vi.mock('@/assets/gh-light.svg', () => ({ default: 'gh-light.svg' }));

const mockedUseTheme = vi.mocked(useTheme);

describe('Footer', () => {
  beforeEach(() => {
    mockedUseTheme.mockReturnValue({ theme: Theme.Light, setTheme: vi.fn() });
  });

  it('renders the year', () => {
    render(<Footer />);
    expect(screen.getByText('2026')).toBeInTheDocument();
  });

  it('renders a github link that opens in a new tab', () => {
    render(<Footer />);

    const link = screen.getByRole('link', { name: /author github link/iu });

    expect(link).toHaveAttribute('href', 'https://github.com/abeilleee');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders the github logo with alt text', () => {
    render(<Footer />);
    expect(screen.getByAltText('Author github link')).toBeInTheDocument();
  });

  it('uses the dark icon for the light theme', () => {
    mockedUseTheme.mockReturnValue({ theme: Theme.Light, setTheme: vi.fn() });

    render(<Footer />);

    expect(screen.getByAltText('Author github link')).toHaveAttribute(
      'src',
      expect.stringContaining('gh.svg'),
    );
  });

  it('uses the light icon for the dark theme', () => {
    mockedUseTheme.mockReturnValue({ theme: Theme.Dark, setTheme: vi.fn() });

    render(<Footer />);

    expect(screen.getByAltText('Author github link')).toHaveAttribute(
      'src',
      expect.stringContaining('gh-light.svg'),
    );
  });
});
