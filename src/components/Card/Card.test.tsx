import { fireEvent, render, screen } from '@testing-library/react';
import { character1 } from '@/tests/fixtures';
import { Card } from './Card';

const navigateMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    params,
    ...props
  }: {
    children: React.ReactNode;
    to: string;
    params?: { characterId?: string };
  }) => (
    <a href={`${to}/${params?.characterId ?? ''}`} {...props}>
      {children}
    </a>
  ),
  useNavigate: () => navigateMock,
}));

describe('Card', () => {
  beforeEach(() => {
    navigateMock.mockClear();
  });

  describe('compact variant', () => {
    it('renders the character name', () => {
      render(<Card character={character1} />);
      expect(screen.getByText(character1.name)).toBeInTheDocument();
    });

    it('renders the status badge', () => {
      render(<Card character={character1} />);
      expect(screen.getByText(character1.status)).toBeInTheDocument();
    });

    it('renders the image with the name as alt', () => {
      render(<Card character={character1} />);
      expect(screen.getByAltText(character1.name)).toBeInTheDocument();
    });

    it('renders compact labels only', () => {
      render(<Card character={character1} />);
      expect(screen.getByText('Species')).toBeInTheDocument();
      expect(screen.getByText('Gender')).toBeInTheDocument();
      expect(screen.queryByText('Origin')).not.toBeInTheDocument();
      expect(screen.queryByText('Episodes')).not.toBeInTheDocument();
    });

    it('does not render the close button', () => {
      render(<Card character={character1} />);
      expect(screen.queryByRole('button', { name: 'Close details' })).not.toBeInTheDocument();
    });

    it('does not render the created date', () => {
      render(<Card character={character1} />);
      expect(screen.queryByText(/created/iu)).not.toBeInTheDocument();
    });

    it('wraps the card in a link', () => {
      render(<Card character={character1} />);
      expect(screen.getByRole('link')).toBeInTheDocument();
    });

    it('uses data-testid="character-card"', () => {
      render(<Card character={character1} />);
      expect(screen.getByTestId('character-card')).toBeInTheDocument();
    });
  });

  describe('detailed variant', () => {
    it('renders all detailed labels', () => {
      render(<Card character={character1} variant="detailed" />);
      expect(screen.getByText('Species')).toBeInTheDocument();
      expect(screen.getByText('Gender')).toBeInTheDocument();
      expect(screen.getByText('Type')).toBeInTheDocument();
      expect(screen.getByText('Origin')).toBeInTheDocument();
      expect(screen.getByText('Location')).toBeInTheDocument();
      expect(screen.getByText('Episodes')).toBeInTheDocument();
    });

    it('renders the close button', () => {
      render(<Card character={character1} variant="detailed" />);
      expect(screen.getByRole('button', { name: 'Close details' })).toBeInTheDocument();
    });

    it('navigates to /characters on close click', () => {
      render(<Card character={character1} variant="detailed" />);
      fireEvent.click(screen.getByRole('button', { name: 'Close details' }));
      expect(navigateMock).toHaveBeenCalledWith({ to: '/characters', search: true });
    });

    it('renders the created date', () => {
      render(<Card character={character1} variant="detailed" />);
      expect(screen.getByText(/created/iu)).toBeInTheDocument();
    });

    it('does not wrap the card in a link', () => {
      render(<Card character={character1} variant="detailed" />);
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('uses data-testid="character-detail"', () => {
      render(<Card character={character1} variant="detailed" />);
      expect(screen.getByTestId('character-detail')).toBeInTheDocument();
    });
  });

  describe('status variants', () => {
    it.each([
      ['Alive', 'success'],
      ['Dead', 'danger'],
      ['unknown', 'neutral'],
    ] as const)('renders %s status with %s badge variant', (status, variant) => {
      render(<Card character={{ ...character1, status }} />);
      expect(screen.getByText(status)).toHaveClass(variant);
    });
  });

  describe('image fallback', () => {
    it('shows placeholder when the image fails to load', () => {
      render(<Card character={character1} />);
      const img = screen.getByAltText(character1.name);
      fireEvent.error(img);
      expect(img).toHaveAttribute('src', expect.stringContaining('placeholder'));
    });
  });

  describe('type fallback', () => {
    it('renders "—" when type is empty', () => {
      render(<Card character={character1} variant="detailed" />);
      expect(screen.getByText('—')).toBeInTheDocument();
    });
  });

  describe('episodes count', () => {
    it('renders the number of episodes', () => {
      render(<Card character={character1} variant="detailed" />);
      expect(screen.getByText(String(character1.episode.length))).toBeInTheDocument();
    });
  });
});
