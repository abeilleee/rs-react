import { render, screen } from '@testing-library/react';
import { Loader } from './Loader';

describe('Loader', () => {
  it('renders the default text', () => {
    render(<Loader />);
    expect(screen.getByText('Loading')).toBeInTheDocument();
  });

  it('renders the custom text when provided', () => {
    render(<Loader text="Please wait" />);
    expect(screen.getByText('Please wait')).toBeInTheDocument();
  });

  it('does not render the default text when a custom one is provided', () => {
    render(<Loader text="Please wait" />);
    expect(screen.queryByText('Loading')).not.toBeInTheDocument();
  });

  it('renders three dots', () => {
    render(<Loader />);
    expect(screen.getAllByTestId('loader-dot')).toHaveLength(3);
  });
});
