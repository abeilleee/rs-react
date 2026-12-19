import { useParams } from '@tanstack/react-router';
import { Card } from '@/components/Card';
import { Message } from '@/components/Message';
import { CardSkeleton } from '@/components/CardSkeleton';
import { useCharacter } from '@/hooks/useCharacter';
import s from './DetailedPage.module.css';

export const DetailedPage = () => {
  const { characterId } = useParams({ from: '/characters/$characterId' });
  const { state } = useCharacter({ id: Number(characterId) });

  const renderContent = () => {
    switch (state.status) {
      case 'empty':
        return <Message variant="info">Character not found</Message>;

      case 'loading':
        return <CardSkeleton variant="detailed" />;

      case 'error':
        return <Message variant="error">{state.message}</Message>;

      case 'success':
        return <Card character={state.data} variant="detailed" />;
    }
  };

  return (
    <div className={s.container}>
      <div className={s.sticky}>{renderContent()}</div>
    </div>
  );
};
