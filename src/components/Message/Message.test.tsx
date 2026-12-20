import { render, screen } from '@testing-library/react';
import { Message } from './Message';

describe('Message', () => {
  it('renders children', () => {
    render(<Message variant="info">No characters found</Message>);
    expect(screen.getByText('No characters found')).toBeInTheDocument();
  });

  it('renders the message inside a paragraph', () => {
    render(<Message variant="info">No characters found</Message>);
    expect(screen.getByText('No characters found').tagName).toBe('P');
  });

  it('applies the message class to the container', () => {
    const { container } = render(<Message variant="info">Text</Message>);
    expect(container.firstChild).toHaveClass('message');
  });

  it.each(['info', 'error'] as const)('applies the %s variant class', (variant) => {
    const { container } = render(<Message variant={variant}>Text</Message>);
    expect(container.firstChild).toHaveClass(variant);
  });

  it('renders info and error variants differently', () => {
    const { container: infoContainer } = render(<Message variant="info">Info</Message>);
    const { container: errorContainer } = render(<Message variant="error">Error</Message>);

    expect(infoContainer.firstChild).toHaveClass('info');
    expect(infoContainer.firstChild).not.toHaveClass('error');
    expect(errorContainer.firstChild).toHaveClass('error');
    expect(errorContainer.firstChild).not.toHaveClass('info');
  });
});
