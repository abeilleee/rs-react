import { createFileRoute } from '@tanstack/react-router';
import { MainPage } from '@/pages/MainPage';

type CatalogSearch = {
  page?: number;
  search?: string;
};

export const Route = createFileRoute('/')({
  component: RouteComponent,
  validateSearch: (search: Record<string, unknown>): CatalogSearch => {
    const pageNum = Number(search.page);

    return {
      page: Number.isFinite(pageNum) && pageNum >= 1 ? Math.floor(pageNum) : undefined,
      search: typeof search.search === 'string' && search.search !== '' ? search.search : undefined,
    };
  },
});

function RouteComponent() {
  return <MainPage />;
}
