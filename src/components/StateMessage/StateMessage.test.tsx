import { render, screen } from '@testing-library/react';
import { StateMessage } from './StateMessage';

describe('StateMessage', () => {
  it('renders the message text', () => {
    render(<StateMessage message="Loading..." />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders with placeholder variant by default', () => {
    const { container } = render(<StateMessage message="Loading..." />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('placeholder');
  });

  it('does not set role when variant is placeholder', () => {
    const { container } = render(<StateMessage message="Loading..." />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).not.toHaveAttribute('role');
  });

  it('applies error variant class', () => {
    const { container } = render(<StateMessage message="Error" variant="error" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).toContain('error');
  });

  it('applies custom className', () => {
    const { container } = render(<StateMessage message="Loading..." className="custom" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveClass('custom');
  });

  it('renders children when provided', () => {
    render(
      <StateMessage message="Error">
        <button type="button">Retry</button>
      </StateMessage>,
    );
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('renders without children', () => {
    const { container } = render(<StateMessage message="Loading..." />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.querySelector('p')).toHaveTextContent('Loading...');
    expect(root.children).toHaveLength(1);
  });

  it('applies message class on the paragraph', () => {
    const { container } = render(<StateMessage message="Loading..." />);
    const p = container.querySelector('p') as HTMLElement;
    expect(p.className).toContain('message');
  });
});
