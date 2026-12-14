import { useEffect } from 'react';
import { getLocationWeather } from '@/api/api';
import { Button } from '@/components/Button';
import { SavedLocationItemSkeleton } from '@/components/SavedLocationItemSkeleton';
import { RefreshIcon } from '@/icons/refresh-icon';
import { TrashIcon } from '@/icons/trash-icon';
import { mapWeatherResponse } from '@/utils/mapWeatherResponse';
import { getErrorMsg } from '@/utils/getErrorMsg';
import { formatDate } from '@/utils/formatDate';
import { capitalize } from '@/utils/capitalize';
import type { SavedLocation, Weather } from '@/types';
import s from './SavedLocationItem.module.css';

interface Props {
  location: SavedLocation;
  onRemove: (payload: { id: string }) => void;
  onRefetch: (payload: { id: string }) => void;
  onFetchSuccess: (payload: { id: string; weather: Weather }) => void;
  onFetchError: (payload: { id: string; error: string }) => void;
}

export interface WeatherRow {
  label: string;
  value: string | number;
}

export const rows = (weather: Weather): WeatherRow[] => [
  {
    label: 'Feels',
    value: `${weather.apparent_temperature} ${weather.temp_units}`,
  },
  {
    label: 'Humidity',
    value: weather.relative_humidity_2m === null ? '—' : `${weather.relative_humidity_2m}%`,
  },
  {
    label: 'Cloud',
    value: weather.cloud_cover === null ? '—' : `${weather.cloud_cover}%`,
  },
  {
    label: 'UV',
    value: weather.uv_index,
  },
];

export const SavedLocationItem = ({
  location,
  onRemove,
  onRefetch,
  onFetchSuccess,
  onFetchError,
}: Props) => {
  useEffect(() => {
    if (location.status !== 'loading') {
      return;
    }

    const controller = new AbortController();

    getLocationWeather(
      { latitude: location.latitude, longitude: location.longitude, units: location.units },
      controller.signal,
    )
      .then((response) =>
        onFetchSuccess({ id: location.id, weather: mapWeatherResponse(response) }),
      )
      .catch((error: unknown) => {
        const message = getErrorMsg(error);
        if (message === null) return;
        onFetchError({ id: location.id, error: message });
      });

    return () => controller.abort();
  }, [
    location.id,
    location.latitude,
    location.longitude,
    location.units,
    location.status,
    onFetchSuccess,
    onFetchError,
  ]);

  const isLoading = location.status === 'loading';
  const isError = location.status === 'error';
  const isSuccess = location.status === 'success';

  if (isLoading) {
    return <SavedLocationItemSkeleton />;
  }

  return (
    <div className={`card ${s.container}`}>
      <div className={s.head}>
        <div className={s.titleBlock}>
          <h3 className={s.name}>{capitalize(location.name)}</h3>
          {isSuccess && location.weather && (
            <p className={s.updated}>Updated {formatDate(location.weather.fetchedAt)}</p>
          )}
        </div>
        {isSuccess && location.weather && (
          <span className={s.temp}>
            {location.weather.temp} {location.weather.temp_units}
          </span>
        )}
        <div className={s.actions}>
          <Button
            type="button"
            onClick={() => onRefetch({ id: location.id })}
            disabled={isLoading}
            aria-label={`Update weather for ${location.name}`}
            title="Update"
          >
            <RefreshIcon />
          </Button>
          <Button
            type="button"
            onClick={() => onRemove({ id: location.id })}
            aria-label={`Remove ${location.name}`}
            title="Remove"
          >
            <TrashIcon />
          </Button>
        </div>
      </div>
      {isSuccess && location.weather && (
        <dl className={s.details}>
          {rows(location.weather).map(({ label, value }) => (
            <div key={label} className={s.row}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {isError && <p className={s.error}>{location.error ?? 'Failed to load'}</p>}
    </div>
  );
};
