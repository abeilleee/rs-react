import { createFileRoute, Outlet } from '@tanstack/react-router';
import { MainPage } from '@/pages/MainPage';
import g from '@/global.module.css';

type CatalogSearch = {
  page?: number;
  search?: string;
};

export const Route = createFileRoute('/characters')({
  component: RouteComponent,
  validateSearch: (search: Record<string, unknown>): CatalogSearch => {
    const pageNum = Number(search.page);

    return {
      page: Number.isFinite(pageNum) && pageNum >= 1 ? Math.floor(pageNum) : 1,
      search: typeof search.search === 'string' && search.search !== '' ? search.search : undefined,
    };
  },
});

function RouteComponent() {
  return (
    <div className={g.catalog}>
      <MainPage />
      <Outlet />
    </div>
  );
}
