import { Cart } from '@/components/Cart';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { selectCartCount, useCartStore, useCartStoreBase } from '@/store/cart.store';
import s from './Header.module.css';

export const Header = () => {
  const setCartOpen = useCartStore.use.setCartOpen();
  const count = useCartStoreBase(selectCartCount);

  return (
    <header className={s.header}>
      <h1 className={s.title}>MINI shop</h1>
      <div className={s.actions}>
        <button type="button" className={s.tab} onClick={() => setCartOpen(true)}>
          Cart
          {count > 0 && <span className={s.badge}>({count})</span>}
        </button>
        <ThemeSwitcher />
      </div>
      <Cart />
    </header>
  );
};
