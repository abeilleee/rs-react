import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Theme } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import { ThemeSwitcher } from './ThemeSwitcher';

vi.mock('@/hooks/useTheme', () => ({
  useTheme: vi.fn(),
}));

const mockedUseTheme = vi.mocked(useTheme);

const setup = (theme: Theme = Theme.Light) => {
  const setTheme = vi.fn();
  mockedUseTheme.mockReturnValue({ theme, setTheme });

  render(<ThemeSwitcher />);

  return { setTheme };
};

describe('ThemeSwitcher', () => {
  it('renders a switch button with an accessible name', () => {
    setup();
    expect(screen.getByRole('switch', { name: 'Theme' })).toBeInTheDocument();
  });

  it('is unchecked in the light theme', () => {
    setup(Theme.Light);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
  });

  it('is checked in the dark theme', () => {
    setup(Theme.Dark);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('sets data-theme to the current theme', () => {
    setup(Theme.Dark);
    expect(screen.getByRole('switch')).toHaveAttribute('data-theme', Theme.Dark);
  });

  it('sets theme to dark when toggled from light', async () => {
    const { setTheme } = setup(Theme.Light);

    await userEvent.click(screen.getByRole('switch'));

    expect(setTheme).toHaveBeenCalledWith(Theme.Dark);
  });

  it('sets theme to light when toggled from dark', async () => {
    const { setTheme } = setup(Theme.Dark);

    await userEvent.click(screen.getByRole('switch'));

    expect(setTheme).toHaveBeenCalledWith(Theme.Light);
  });
});
