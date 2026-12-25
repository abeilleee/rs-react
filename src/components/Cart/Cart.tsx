import { useEffect } from 'react';
import { Button } from '@/components/Button';
import { CartItem } from '@/components/CartItem';
import {
  selectCartCount,
  selectCartTotal,
  useCartStore,
  useCartStoreBase,
} from '@/store/cart.store';
import { cn } from '@/utils/cn';
import s from './Cart.module.css';

export const Cart = () => {
  const items = useCartStore.use.items();
  const clearCart = useCartStore.use.clearCart();
  const setCartOpen = useCartStore.use.setCartOpen();
  const isOpen = useCartStore.use.isCartOpen();
  const total = useCartStoreBase(selectCartTotal);
  const count = useCartStoreBase(selectCartCount);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartOpen(false);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setCartOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className={s.overlay} onClick={() => setCartOpen(false)} role="presentation">
      <div className={s.container} role="none" onClick={(e) => e.stopPropagation()}>
        <div className={s.header}>
          <h2 className={s.title}>Cart</h2>
          {items.size > 0 && (
            <button type="button" className={s.clear} onClick={clearCart}>
              Clear all
            </button>
          )}
        </div>
        {items.size === 0 ? (
          <div className={s.empty}>
            <p>Your Cart is empty</p>
            <Button onClick={() => setCartOpen(false)}>Continue shopping</Button>
          </div>
        ) : (
          <>
            <ul className={s.list}>
              {Array.from(items.values()).map((item) => (
                <CartItem key={item.product.id} item={item} />
              ))}
            </ul>
            <footer className={s.summary}>
              <div className={s.row}>
                <span>Quantity</span>
                <span>{count} pcs</span>
              </div>
              <div className={cn(s.row, s.total)}>
                <span>Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  );
};
