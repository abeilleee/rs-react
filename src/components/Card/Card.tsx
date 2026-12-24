import { useState } from 'react';
import { Button } from '@/components/Button';
import { CartIcon } from '@/icons/cart.icon';
import { ImageIcon } from '@/icons/image.icon';
import type { Product } from '@/types';
import s from './Card.module.css';

interface Props {
  product: Product;
}

export const Card = ({ product }: Props) => {
  const [imgError, setImgError] = useState(false);
  const { title, price, description, category, image } = product;

  return (
    <article className={s.card}>
      <div className={s.media}>
        {imgError ? (
          <div className={s.placeholder}>
            <ImageIcon size={100} />
          </div>
        ) : (
          <img
            src={image}
            alt={title}
            className={s.image}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        )}
      </div>
      <div className={s.info}>
        <span className={s.category}>{category}</span>
        <div className={s.body}>
          <h3 className={s.title} title={title}>
            {title}
          </h3>
          <p className={s.description} title={description}>
            {description}
          </p>
        </div>
        <p className={s.price}>${price.toFixed(2)}</p>
        <Button onClick={() => {}} icon={<CartIcon />}>
          Add to Cart
        </Button>
      </div>
    </article>
  );
};
