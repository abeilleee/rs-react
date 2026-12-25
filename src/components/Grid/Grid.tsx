import { Card } from '@/components/Card';
import { useCatalogStore } from '@/store/catalog.store';
import { Category } from '@/types';
import s from './Grid.module.css';

export const Grid = () => {
  const products = useCatalogStore.use.products();
  const activeTab = useCatalogStore.use.activeTab();

  const visible =
    activeTab === Category.All ? [...products.values()].flat() : (products.get(activeTab) ?? []);

  return (
    <div className={s.grid}>
      {visible.map((product) => (
        <Card key={product.id} product={product} />
      ))}
    </div>
  );
};
