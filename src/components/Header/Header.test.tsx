import { render, screen } from '@testing-library/react';
import { Header } from './Header';

vi.mock('@/components/ErrorTriggerButton', () => ({
  ErrorTriggerButton: () => <button type="button">Trigger error</button>,
}));

describe('Header', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders a header element', () => {
    render(<Header />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('renders the title', () => {
    render(<Header />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Weather Dashboard' }),
    ).toBeInTheDocument();
  });

  it('renders ErrorTriggerButton inside the header', () => {
    render(<Header />);
    expect(screen.getByRole('button', { name: 'Trigger error' })).toBeInTheDocument();
  });
});
