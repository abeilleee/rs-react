import { Header } from '@/components/Header';
import { SearchBar } from '@/components/SearchBar';
import { Section } from '@/components/Section';
import { WeatherCard } from '@/components/WeatherCard';
import { StateMessage } from '@/components/StateMessage';
import { WeatherCardSkeleton } from '@/components/WeatherCardSkeleton';
import { Footer } from '@/components/Footer';
import { useLocationWeather } from '@/hooks/useLocationWeather';
import './index.css';
import './tokens.css';

export function App() {
  const { state, setParams } = useLocationWeather();

  return (
    <div className="layout">
      <Header />
      <main>
        <SearchBar onSearch={setParams} />
        <div className="wrapper">
          <Section title="Search result">
            {state.status === 'loading' && <WeatherCardSkeleton />}
            {state.status === 'error' && <StateMessage variant="error" message={state.message} />}
            {state.status === 'idle' && (
              <StateMessage message="🌤️ Search for a location above to see the weather." />
            )}
            {state.status === 'empty' && (
              <StateMessage
                message={`🔍 We couldn't find “${state.location}”. Try another spelling.`}
              />
            )}
            {state.status === 'success' && <WeatherCard data={state.data} city={state.location} />}
          </Section>
          <Section title="Saved locations">SAVED LOCATIONS</Section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
