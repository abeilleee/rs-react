import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders children', () => {
    render(<Badge variant="success">Alive</Badge>);
    expect(screen.getByText('Alive')).toBeInTheDocument();
  });

  it('renders as a span', () => {
    render(<Badge variant="success">Alive</Badge>);
    expect(screen.getByText('Alive').tagName).toBe('SPAN');
  });

  it.each(['success', 'danger', 'neutral'] as const)('applies the %s variant class', (variant) => {
    render(<Badge variant={variant}>Status</Badge>);
    expect(screen.getByText('Status')).toHaveClass(variant);
  });

  it('applies an additional className', () => {
    render(
      <Badge variant="success" className="extra">
        Alive
      </Badge>,
    );
    expect(screen.getByText('Alive')).toHaveClass('extra');
  });
});
