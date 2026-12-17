import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorTriggerButton } from '@/components/ErrorTriggerButton';
import { ErrorBoundary } from './ErrorBoundary';

describe('ErrorBoundary', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the fallback, hides the child and logs the error when a child throws', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();

    render(
      <ErrorBoundary>
        <ErrorTriggerButton />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: /trigger error/iu }));

    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/iu);
    expect(screen.queryByRole('button', { name: /trigger error/iu })).not.toBeInTheDocument();
    expect(consoleSpy.mock.calls.some(([label]) => label === 'ErrorBoundary caught:')).toBe(true);
  });

  it('restores the child after clicking Try again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();

    render(
      <ErrorBoundary>
        <ErrorTriggerButton />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: /trigger error/iu }));
    await user.click(screen.getByRole('button', { name: /try again/iu }));

    expect(screen.getByRole('button', { name: /trigger error/iu })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
