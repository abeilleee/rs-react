import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorTriggerButton } from './ErrorTriggerButton';

describe('ErrorTriggerButton', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the trigger button', () => {
    render(<ErrorTriggerButton />);
    const btn = screen.getByRole('button', { name: 'Trigger error' });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute('type', 'button');
  });

  it('throws an error when clicked', async () => {
    const user = userEvent.setup();
    render(<ErrorTriggerButton />);

    await expect(user.click(screen.getByRole('button'))).rejects.toThrow(
      'Test error from ErrorTrigger',
    );
  });
});
