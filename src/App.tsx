import { Header } from '@/components/Header';
import { SearchBar } from '@/components/SearchBar';
import { Footer } from '@/components/Footer';
import './index.css';

export function App() {
  return (
    <div className="layout">
      <Header />
      <main>
        <SearchBar />
      </main>
      <Footer />
    </div>
  );
}
