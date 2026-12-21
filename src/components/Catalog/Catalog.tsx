import { Card } from '@/components/Card';
import { CardSkeleton } from '@/components/CardSkeleton';
import { Message } from '@/components/Message';
import type { State } from '@/hooks/useRequest';
import type { CharactersResponseDto } from '@/types';
import { cn } from '@/utils/cn';
import s from './Catalog.module.css';

interface Props {
  state: State<CharactersResponseDto>;
}

const SKELETON_COUNT = 8;

export const Catalog = ({ state }: Props) => {
  const isMessage = state.status === 'empty' || state.status === 'error';

  const renderContent = () => {
    switch (state.status) {
      case 'empty':
        return <Message variant="info">No characters match your search</Message>;

      case 'loading':
        return Array.from({ length: SKELETON_COUNT }, (_, i) => <CardSkeleton key={i} />);

      case 'error':
        return <Message variant="error">{state.message}</Message>;

      case 'success':
        return state.data.results.map((character) => (
          <Card key={character.id} character={character} />
        ));
    }
  };

  return (
    <div
      className={cn(s.container, isMessage && s.flex)}
      data-testid="catalog"
      data-status={state.status}
    >
      {renderContent()}
    </div>
  );
};
