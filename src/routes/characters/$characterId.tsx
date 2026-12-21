import { createFileRoute, notFound } from '@tanstack/react-router';
import { DetailedPage } from '@/pages/DetailedPage';

export const Route = createFileRoute('/characters/$characterId')({
  beforeLoad: ({ params }) => {
    const id = Number(params.characterId);
    if (!Number.isInteger(id) || id <= 0) {
      throw notFound();
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  return <DetailedPage />;
}
