import { Outlet, createRootRoute } from '@tanstack/react-router';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { NotFoundPage } from '@/pages/NotFoundPage';
import g from '@/global.module.css';

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: () => <NotFoundPage />,
});

function RootComponent() {
  return (
    <div className={g.layout}>
      <Header />
      <main className={g.main}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
