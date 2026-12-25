import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CART_STORAGE_KEY } from '@/constants';
import type { Product } from '@/types';
import { createSelectors } from './create-selectors';

type Tagged = { kind: 'Map'; value: unknown[] };

const isTagged = (value: unknown): value is Tagged =>
  typeof value === 'object' && value !== null && 'kind' in value && 'value' in value;

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartState {
  items: Map<number, CartItem>;
  isCartOpen: boolean;
  addItem: (product: Product) => void;
  decrementItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  setCartOpen: (isOpen: boolean) => void;
}

export const useCartStoreBase = create<CartState>()(
  persist(
    (set, get) => ({
      items: new Map(),
      isCartOpen: false,
      addItem: (product) => {
        const nextState = new Map(get().items);
        const existing = nextState.get(product.id);

        nextState.set(
          product.id,
          existing ? { ...existing, quantity: existing.quantity + 1 } : { product, quantity: 1 },
        );

        set({ items: nextState });
      },
      decrementItem: (productId) => {
        const nextState = new Map(get().items);
        const existing = nextState.get(productId);

        if (!existing) {
          return;
        }

        if (existing.quantity <= 1) {
          nextState.delete(productId);
        } else {
          nextState.set(productId, {
            ...existing,
            quantity: existing.quantity - 1,
          });
        }

        set({ items: nextState });
      },
      removeItem: (productId) => {
        const nextState = new Map(get().items);
        nextState.delete(productId);
        set({ items: nextState });
      },
      clearCart: () => {
        set({ items: new Map() });
      },
      setCartOpen: (isOpen) => {
        set({ isCartOpen: isOpen });
      },
    }),
    {
      name: CART_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage, {
        replacer: (_key, value) =>
          value instanceof Map ? { kind: 'Map', value: Array.from(value.entries()) } : value,
        reviver: (_key, value) => {
          if (!isTagged(value)) return value;
          return value.kind === 'Map'
            ? new Map(value.value as [unknown, unknown][])
            : new Set(value.value);
        },
      }),
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export const useCartStore = createSelectors(useCartStoreBase);

export const selectCartTotal = (state: CartState) => {
  let total = 0;

  for (const item of state.items.values()) {
    total += item.product.price * item.quantity;
  }

  return total;
};

export const selectCartCount = (state: CartState) => {
  let count = 0;

  for (const item of state.items.values()) {
    count += item.quantity;
  }

  return count;
};

export const selectProductQuantity = (productId: number) => (state: CartState) =>
  state.items.get(productId)?.quantity ?? 0;
