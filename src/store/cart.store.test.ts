import { CART_STORAGE_KEY } from '@/constants';
import { product, product2 } from '@/test/fixtures';
import {
  selectCartCount,
  selectCartTotal,
  selectProductQuantity,
  useCartStoreBase,
} from './cart.store';

beforeEach(() => {
  useCartStoreBase.setState({ items: new Map(), isCartOpen: false });
});

describe('cart.store', () => {
  describe('addItem', () => {
    it('adds a new product with quantity 1', () => {
      useCartStoreBase.getState().addItem(product);

      const item = useCartStoreBase.getState().items.get(product.id);

      expect(item).toEqual({ product, quantity: 1 });
    });

    it('increments quantity when the product is already in the cart', () => {
      const { addItem } = useCartStoreBase.getState();
      addItem(product);
      addItem(product);

      expect(useCartStoreBase.getState().items.get(product.id)?.quantity).toBe(2);
    });

    it('keeps other products untouched', () => {
      const { addItem } = useCartStoreBase.getState();
      addItem(product);
      addItem(product2);

      expect(useCartStoreBase.getState().items.size).toBe(2);
      expect(useCartStoreBase.getState().items.get(product.id)?.quantity).toBe(1);
      expect(useCartStoreBase.getState().items.get(product2.id)?.quantity).toBe(1);
    });
  });

  describe('decrementItem', () => {
    it('decrements quantity when it is greater than 1', () => {
      const { addItem, decrementItem } = useCartStoreBase.getState();
      addItem(product);
      addItem(product);

      decrementItem(product.id);

      expect(useCartStoreBase.getState().items.get(product.id)?.quantity).toBe(1);
    });

    it('removes the item when quantity reaches 1', () => {
      const { addItem, decrementItem } = useCartStoreBase.getState();
      addItem(product);

      decrementItem(product.id);

      expect(useCartStoreBase.getState().items.has(product.id)).toBe(false);
    });

    it('does nothing for a product that is not in the cart', () => {
      const { decrementItem } = useCartStoreBase.getState();

      decrementItem(product.id);

      expect(useCartStoreBase.getState().items.size).toBe(0);
    });
  });

  describe('removeItem', () => {
    it('removes the item from the cart', () => {
      const { addItem, removeItem } = useCartStoreBase.getState();
      addItem(product);
      addItem(product2);

      removeItem(product.id);

      expect(useCartStoreBase.getState().items.has(product.id)).toBe(false);
      expect(useCartStoreBase.getState().items.has(product2.id)).toBe(true);
    });

    it('does nothing for a product that is not in the cart', () => {
      const { removeItem } = useCartStoreBase.getState();

      removeItem(product.id);

      expect(useCartStoreBase.getState().items.size).toBe(0);
    });
  });

  describe('clearCart', () => {
    it('removes all items', () => {
      const { addItem, clearCart } = useCartStoreBase.getState();
      addItem(product);
      addItem(product2);

      clearCart();

      expect(useCartStoreBase.getState().items.size).toBe(0);
    });
  });

  describe('setCartOpen', () => {
    it('sets isCartOpen to true', () => {
      useCartStoreBase.getState().setCartOpen(true);
      expect(useCartStoreBase.getState().isCartOpen).toBe(true);
    });

    it('sets isCartOpen to false', () => {
      useCartStoreBase.getState().setCartOpen(true);
      useCartStoreBase.getState().setCartOpen(false);
      expect(useCartStoreBase.getState().isCartOpen).toBe(false);
    });
  });

  describe('selectors', () => {
    it('selectCartTotal sums price * quantity across items', () => {
      const { addItem } = useCartStoreBase.getState();
      addItem(product);
      addItem(product);
      addItem(product2);

      expect(selectCartTotal(useCartStoreBase.getState())).toBe(40);
    });

    it('selectCartTotal returns 0 for an empty cart', () => {
      expect(selectCartTotal(useCartStoreBase.getState())).toBe(0);
    });

    it('selectCartCount sums quantities across items', () => {
      const { addItem } = useCartStoreBase.getState();
      addItem(product);
      addItem(product);
      addItem(product2);

      expect(selectCartCount(useCartStoreBase.getState())).toBe(3);
    });

    it('selectCartCount returns 0 for an empty cart', () => {
      expect(selectCartCount(useCartStoreBase.getState())).toBe(0);
    });

    it('selectProductQuantity returns the quantity for a product in the cart', () => {
      const { addItem } = useCartStoreBase.getState();
      addItem(product);
      addItem(product);

      expect(selectProductQuantity(product.id)(useCartStoreBase.getState())).toBe(2);
    });

    it('selectProductQuantity returns 0 for a product not in the cart', () => {
      expect(selectProductQuantity(product.id)(useCartStoreBase.getState())).toBe(0);
    });
  });

  describe('persist', () => {
    it('persists items to localStorage as a tagged Map', () => {
      useCartStoreBase.getState().addItem(product);

      const raw = localStorage.getItem(CART_STORAGE_KEY);

      expect(raw).not.toBeNull();

      const parsed = JSON.parse(raw as string);

      expect(parsed.state.items).toEqual({
        kind: 'Map',
        value: [[product.id, { product, quantity: 1 }]],
      });
    });

    it('rehydrates items from localStorage', async () => {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({
          state: {
            items: {
              kind: 'Map',
              value: [[product.id, { product, quantity: 2 }]],
            },
          },
          version: 0,
        }),
      );

      await useCartStoreBase.persist.rehydrate();

      expect(useCartStoreBase.getState().items.get(product.id)?.quantity).toBe(2);
    });
  });
});
