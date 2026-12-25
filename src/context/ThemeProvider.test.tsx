import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Theme } from '@/constants';
import { useTheme } from '@/hooks/useTheme';
import { getTheme, setTheme } from '@/utils/themeStorage';
import { ThemeProvider } from './ThemeProvider';

vi.mock('@/utils/themeStorage', () => ({
  getTheme: vi.fn(),
  setTheme: vi.fn(),
}));

const mockedGetTheme = vi.mocked(getTheme);
const mockedSetTheme = vi.mocked(setTheme);

const Consumer = () => {
  const { theme, setTheme: set } = useTheme();

  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <button type="button" onClick={() => set(Theme.Dark)}>
        Set dark
      </button>
      <button type="button" onClick={() => set(Theme.Light)}>
        Set light
      </button>
    </div>
  );
};

const renderProvider = (initialTheme: Theme = Theme.Light) => {
  mockedGetTheme.mockReturnValue(initialTheme);

  render(
    <ThemeProvider>
      <Consumer />
    </ThemeProvider>,
  );
};

beforeEach(() => {
  vi.clearAllMocks();
  delete document.documentElement.dataset.theme;
});

describe('ThemeProvider', () => {
  it('initializes the theme from getTheme', () => {
    renderProvider(Theme.Dark);
    expect(screen.getByTestId('theme')).toHaveTextContent(Theme.Dark);
  });

  it('defaults to the value returned by getTheme', () => {
    renderProvider(Theme.Light);
    expect(screen.getByTestId('theme')).toHaveTextContent(Theme.Light);
  });

  it('sets data-theme on documentElement to the current theme', () => {
    renderProvider(Theme.Dark);
    expect(document.documentElement.dataset.theme).toBe(Theme.Dark);
  });

  it('updates data-theme when the theme changes', async () => {
    renderProvider(Theme.Light);

    await userEvent.click(screen.getByRole('button', { name: 'Set dark' }));

    expect(document.documentElement.dataset.theme).toBe(Theme.Dark);
  });

  it('calls setTheme and updates the context when setTheme is called', async () => {
    renderProvider(Theme.Light);

    await userEvent.click(screen.getByRole('button', { name: 'Set dark' }));

    expect(mockedSetTheme).toHaveBeenCalledWith(Theme.Dark);
    expect(screen.getByTestId('theme')).toHaveTextContent(Theme.Dark);
  });

  it('provides the current theme and setTheme through context', () => {
    renderProvider(Theme.Light);
    expect(screen.getByTestId('theme')).toHaveTextContent(Theme.Light);
  });
});
