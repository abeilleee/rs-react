import { memo } from 'react';
import { InputNumber } from '@/components/InputNumber';
import { CrossIcon } from '@/icons/cross.icon';
import { type CartItem as CartItemType, useCartStore } from '@/store/cart.store';
import s from './CartItem.module.css';

interface Props {
  item: CartItemType;
}

export const CartItem = memo(({ item }: Props) => {
  const { product, quantity } = item;
  const addItem = useCartStore.use.addItem();
  const decrementItem = useCartStore.use.decrementItem();
  const removeItem = useCartStore.use.removeItem();

  return (
    <li className={s.item}>
      <div className={s.left}>
        <img src={product.image} alt={product.title} className={s.image} />
        <div className={s.info}>
          <div className={s.box}>
            <h4 className={s.title}>{product.title}</h4>
            <span className={s.category}>{product.category}</span>
          </div>
          <span className={s.price}>${(product.price * quantity).toFixed(2)}</span>
        </div>
      </div>
      <div className={s.right}>
        <button
          type="button"
          className={s.remove}
          onClick={() => removeItem(item.product.id)}
          aria-label="Remove item"
        >
          <CrossIcon />
        </button>
        <InputNumber
          value={quantity}
          onIncrement={() => addItem(item.product)}
          onDecrement={() => decrementItem(item.product.id)}
        />
      </div>
    </li>
  );
});

CartItem.displayName = 'CartItem';
