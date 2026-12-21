import { render, screen } from '@testing-library/react';
import { character1, character2, charactersPage1 } from '@/tests/fixtures';
import type { State } from '@/hooks/useRequest';
import type { CharactersResponseDto } from '@/types';
import { Catalog } from './Catalog';

vi.mock('@/components/Card', () => ({
  Card: ({ character }: { character: { name: string } }) => (
    <div data-testid="card">{character.name}</div>
  ),
}));

vi.mock('@/components/CardSkeleton', () => ({
  CardSkeleton: () => <div data-testid="card-skeleton" />,
}));

vi.mock('@/components/Message', () => ({
  Message: ({ variant, children }: { variant: string; children: React.ReactNode }) => (
    <div data-testid="message" data-variant={variant}>
      {children}
    </div>
  ),
}));

const renderCatalog = (state: State<CharactersResponseDto>) => render(<Catalog state={state} />);

describe('Catalog', () => {
  describe('loading state', () => {
    it('renders 8 card skeletons', () => {
      renderCatalog({ status: 'loading' });
      expect(screen.getAllByTestId('card-skeleton')).toHaveLength(8);
    });

    it('sets data-status="loading"', () => {
      renderCatalog({ status: 'loading' });
      expect(screen.getByTestId('catalog')).toHaveAttribute('data-status', 'loading');
    });
  });

  describe('success state', () => {
    it('renders a card for each character', () => {
      renderCatalog({ status: 'success', data: charactersPage1 });
      expect(screen.getAllByTestId('card')).toHaveLength(2);
    });

    it('renders the character names', () => {
      renderCatalog({ status: 'success', data: charactersPage1 });
      expect(screen.getByText(character1.name)).toBeInTheDocument();
      expect(screen.getByText(character2.name)).toBeInTheDocument();
    });

    it('sets data-status="success"', () => {
      renderCatalog({ status: 'success', data: charactersPage1 });
      expect(screen.getByTestId('catalog')).toHaveAttribute('data-status', 'success');
    });
  });

  describe('empty state', () => {
    it('renders an info message', () => {
      renderCatalog({ status: 'empty' });
      const message = screen.getByTestId('message');
      expect(message).toHaveAttribute('data-variant', 'info');
      expect(message).toHaveTextContent('No characters match your search');
    });

    it('sets data-status="empty"', () => {
      renderCatalog({ status: 'empty' });
      expect(screen.getByTestId('catalog')).toHaveAttribute('data-status', 'empty');
    });
  });

  describe('error state', () => {
    it('renders an error message with the message text', () => {
      renderCatalog({ status: 'error', message: 'Network problem' });
      const message = screen.getByTestId('message');
      expect(message).toHaveAttribute('data-variant', 'error');
      expect(message).toHaveTextContent('Network problem');
    });

    it('sets data-status="error"', () => {
      renderCatalog({ status: 'error', message: 'Network problem' });
      expect(screen.getByTestId('catalog')).toHaveAttribute('data-status', 'error');
    });
  });

  describe('container class', () => {
    it('applies the flex class for empty and error states', () => {
      const { rerender } = render(<Catalog state={{ status: 'empty' }} />);
      expect(screen.getByTestId('catalog')).toHaveClass('flex');

      rerender(<Catalog state={{ status: 'error', message: 'Error' }} />);
      expect(screen.getByTestId('catalog')).toHaveClass('flex');
    });

    it('does not apply the flex class for loading and success states', () => {
      const { rerender } = render(<Catalog state={{ status: 'loading' }} />);
      expect(screen.getByTestId('catalog')).not.toHaveClass('flex');

      rerender(<Catalog state={{ status: 'success', data: charactersPage1 }} />);
      expect(screen.getByTestId('catalog')).not.toHaveClass('flex');
    });
  });
});
