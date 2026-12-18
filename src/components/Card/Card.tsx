import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Badge, type BadgeVariant } from '@/components/Badge';
import type { CharacterDto, CharacterStatus } from '@/types';
import placeholder from '@/assets/placeholder.jpeg';
import s from './Card.module.css';

interface Props {
  character: CharacterDto;
}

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

export const Card = ({ character }: Props) => {
  const [imgError, setImgError] = useState(false);
  const { id, name, status, species, gender, origin, location, image } = character;

  const onError = () => {
    setImgError(true);
  };

  const details = [
    { label: 'Species', value: species },
    { label: 'Gender', value: gender },
    { label: 'Origin', value: origin.name },
    { label: 'Location', value: location.name },
  ];

  return (
    <Link to="/" params={{ id: String(id) }}>
      <article className={s.card}>
        <div className={s.box}>
          <img
            className={s.image}
            alt={name}
            src={imgError ? placeholder : image}
            onError={onError}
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
        </div>
      </article>
    </Link>
  );
};
