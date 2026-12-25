import { create } from 'zustand';
import { fetchProducts } from '@/api/api';
import { Category, type Product } from '@/types';
import { getErrorMessage } from '@/utils/getErrorMessage';
import { mapProducts } from '@/utils/mapProducts';
import { createSelectors } from './create-selectors';

interface CatalogState {
  products: Map<string, Product[]>;
  activeTab: Category;
  loading: boolean;
  error: string | null;
  getProducts: () => Promise<void>;
  setActiveTab: (tab: Category) => void;
}

export const useCatalogStoreBase = create<CatalogState>()((set, get) => ({
  activeTab: Category.All,
  loading: false,
  error: null,
  products: new Map(),
  setActiveTab: (tab) => set({ activeTab: tab }),
  getProducts: async () => {
    if (get().loading) {
      return;
    }

    set({ loading: true, error: null });

    try {
      const data = await fetchProducts();
      set({ products: mapProducts(data) });
    } catch (error) {
      set({ error: getErrorMessage(error) });
    } finally {
      set({ loading: false });
    }
  },
}));

export const useCatalogStore = createSelectors(useCatalogStoreBase);
