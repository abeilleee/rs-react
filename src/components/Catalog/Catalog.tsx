import { useEffect } from 'react';
import { Button } from '@/components/Button';
import { Grid } from '@/components/Grid';
import { Loader } from '@/components/Loader';
import { Tabs } from '@/components/Tabs';
import { useCatalogStore } from '@/store/catalog.store';
import s from './Catalog.module.css';

export const Catalog = () => {
  const loading = useCatalogStore.use.loading();
  const error = useCatalogStore.use.error();
  const getProducts = useCatalogStore.use.getProducts();

  useEffect(() => {
    getProducts();
  }, [getProducts]);

  if (loading) {
    return (
      <div className={s.message}>
        <Loader text="Loading" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={s.message}>
        <p className={s.error}>{error}</p>
        <Button onClick={getProducts}>Reload</Button>
      </div>
    );
  }

  return (
    <div className={s.catalog}>
      <Tabs />
      <Grid />
    </div>
  );
};
