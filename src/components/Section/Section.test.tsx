import { render, screen } from '@testing-library/react';
import { Section } from './Section';

describe('Section', () => {
  it('renders children inside content', () => {
    render(<Section>Hello world</Section>);
    expect(screen.getByText('Hello world')).toBeInTheDocument();
  });

  it('does not render heading when title is omitted', () => {
    render(<Section>content</Section>);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('renders heading when title is provided', () => {
    render(<Section title="Weather">content</Section>);
    expect(screen.getByRole('heading', { level: 2, name: 'Weather' })).toBeInTheDocument();
  });

  it('does not render action container when action is omitted', () => {
    const { container } = render(<Section>content</Section>);
    expect(container.querySelector('[class*="action"]')).toBeNull();
  });

  it('renders action when provided', () => {
    render(<Section action={<button type="button">Refresh</button>}>content</Section>);
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument();
  });
});
