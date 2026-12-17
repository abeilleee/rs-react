import { Header } from '@/components/Header';
import { SearchBar } from '@/components/SearchBar';
import { Section } from '@/components/Section';
import { WeatherCard } from '@/components/WeatherCard';
import { StateMessage } from '@/components/StateMessage';
import { WeatherCardSkeleton } from '@/components/WeatherCardSkeleton';
import { SavedLocationItem } from '@/components/SavedLocationItem';
import { Button } from '@/components/Button';
import { Footer } from '@/components/Footer';
import { useLocationWeather } from '@/hooks/useLocationWeather';
import { useSavedLocations } from '@/hooks/useSavedLocations';
import './index.css';
import './tokens.css';
import { TrashIcon } from './icons/trash-icon';

export function App() {
  const { state, params, setParams } = useLocationWeather();
  const { add, remove, clear, refetch, onFetchSuccess, onFetchError, locations } =
    useSavedLocations();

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
                message={`🔍 We couldn't find “${params.location}”. Try another spelling.`}
              />
            )}
            {state.status === 'success' && (
              <WeatherCard
                data={state.data}
                city={params.location}
                units={params.units}
                latitude={state.latitude}
                longitude={state.longitude}
                onSave={add}
              />
            )}
          </Section>
          <Section
            title="Saved locations"
            action={
              locations.length > 0 ? (
                <Button type="button" onClick={clear} title="Clear all">
                  <TrashIcon />
                </Button>
              ) : undefined
            }
          >
            {locations.length === 0 && (
              <StateMessage message="💾 No saved locations yet — search and press Save to keep one here." />
            )}
            {locations.map((location, idx) => (
              <SavedLocationItem
                key={`${location}-${idx}`}
                location={location}
                onRemove={remove}
                onRefetch={refetch}
                onFetchSuccess={onFetchSuccess}
                onFetchError={onFetchError}
              />
            ))}
          </Section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
