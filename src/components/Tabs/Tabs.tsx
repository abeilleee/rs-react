import { CATEGORIES } from '@/constants';
import { useCatalogStore } from '@/store/catalog.store';
import s from './Tabs.module.css';

export const Tabs = () => {
  const activeTab = useCatalogStore((state) => state.activeTab);
  const setActiveTab = useCatalogStore((state) => state.setActiveTab);

  return (
    <div className={s.tabs} role="tablist" aria-label="Product categories">
      {CATEGORIES.map((category) => (
        <button
          key={category}
          type="button"
          role="tab"
          aria-selected={category === activeTab}
          className={s.tab}
          onClick={() => setActiveTab(category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
};
