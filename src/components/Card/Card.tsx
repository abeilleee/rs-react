import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Badge, type BadgeVariant } from '@/components/Badge';
import type { CharacterDto, CharacterStatus } from '@/types';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatDate';
import placeholder from '@/assets/placeholder.jpeg';
import s from './Card.module.css';

export type CardVariant = 'compact' | 'detailed';
type DetailLabel = (typeof DETAILED_LABELS_LIST)[number];

interface Props {
  character: CharacterDto;
  variant?: CardVariant;
}

export const COMPACT_LABELS_LIST = ['Species', 'Gender'] as const;
export const DETAILED_LABELS_LIST = [
  ...COMPACT_LABELS_LIST,
  'Type',
  'Origin',
  'Location',
  'Episodes',
] as const;

const getVariant = (status: CharacterStatus): BadgeVariant => {
  switch (status) {
    case 'Alive':
      return 'success';
    case 'Dead':
      return 'danger';
    case 'unknown':
      return 'neutral';
  }
};

export const Card = ({ character, variant = 'compact' }: Props) => {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const { id, name, status, species, gender, type, episode, origin, created, location, image } =
    character;
  const isDetailed = variant === 'detailed';
  const labels = isDetailed ? DETAILED_LABELS_LIST : COMPACT_LABELS_LIST;

  const values: Record<DetailLabel, string> = {
    Species: species,
    Gender: gender,
    Type: type || '—',
    Origin: origin.name,
    Location: location.name,
    Episodes: String(episode.length),
  };

  const details = labels.map((label) => ({ label, value: values[label] }));

  const handleClose = () => {
    navigate({
      to: '/characters',
      search: true,
    });
  };

  const card = (
    <article
      className={cn(s.card, isDetailed && s.detailed)}
      data-testid={isDetailed ? 'character-detail' : 'character-card'}
    >
      {isDetailed && (
        <button type="button" className={s.close} onClick={handleClose} aria-label="Close details">
          ✕
        </button>
      )}
      <div className={s.box}>
        <img
          className={s.image}
          alt={name}
          src={imgError ? placeholder : image}
          onError={() => setImgError(true)}
        />
        <Badge variant={getVariant(status)} className={s.status}>
          {status}
        </Badge>
      </div>
      <div className={s.body}>
        <h3 className={s.name}>{name}</h3>
        <dl className={s.details}>
          {details.map(({ label, value }) => (
            <div className={s.row} key={label}>
              <dt className={s.label}>{label}</dt>
              <dd className={s.value}>{value}</dd>
            </div>
          ))}
        </dl>
        {isDetailed && (
          <p className={s.created}>
            Created: <time dateTime={created}>{formatDate(created)}</time>
          </p>
        )}
      </div>
    </article>
  );

  if (isDetailed) {
    return card;
  }

  return (
    <Link
      to="/characters/$characterId"
      params={{ characterId: String(id) }}
      search={true}
      resetScroll={false}
    >
      {card}
    </Link>
  );
};
