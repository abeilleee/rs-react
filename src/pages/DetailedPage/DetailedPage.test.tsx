import { render, screen } from '@testing-library/react';
import { character1 } from '@/tests/fixtures';
import { DetailedPage } from './DetailedPage';

const useCharacterMock = vi.fn();
let paramsValue: { characterId: string } = { characterId: '1' };

vi.mock('@tanstack/react-router', () => ({
  useParams: () => paramsValue,
  useNavigate: () => vi.fn(),
}));

vi.mock('@/hooks/useCharacter', () => ({
  useCharacter: (args: { id: number }) => useCharacterMock(args),
}));

vi.mock('@/components/CardSkeleton', () => ({
  CardSkeleton: ({ variant }: { variant?: string }) => (
    <div data-testid="card-skeleton" data-variant={variant} />
  ),
}));

describe('DetailedPage', () => {
  beforeEach(() => {
    paramsValue = { characterId: '1' };
    useCharacterMock.mockReset();
  });

  it('passes the numeric character id to useCharacter', () => {
    paramsValue = { characterId: '42' };
    useCharacterMock.mockReturnValue({ state: { status: 'loading' } });

    render(<DetailedPage />);

    expect(useCharacterMock).toHaveBeenCalledWith({ id: 42 });
  });

  it('renders a detailed skeleton while loading', () => {
    useCharacterMock.mockReturnValue({ state: { status: 'loading' } });

    render(<DetailedPage />);

    const skeleton = screen.getByTestId('card-skeleton');
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveAttribute('data-variant', 'detailed');
  });

  it('renders the detailed card on success', () => {
    useCharacterMock.mockReturnValue({
      state: { status: 'success', data: character1 },
    });

    render(<DetailedPage />);

    expect(screen.getByText(character1.name)).toBeInTheDocument();
  });

  it('renders an info message when the character is not found', () => {
    useCharacterMock.mockReturnValue({ state: { status: 'empty' } });

    render(<DetailedPage />);

    expect(screen.getByText('Character not found')).toBeInTheDocument();
  });

  it('renders an error message when the request fails', () => {
    useCharacterMock.mockReturnValue({
      state: { status: 'error', message: 'Network problem' },
    });

    render(<DetailedPage />);

    expect(screen.getByText('Network problem')).toBeInTheDocument();
  });
});
