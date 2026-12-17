import type { LocationResponse, LocationResult, Units, WeatherResponse } from '@/types';
import { HttpError } from '@/api/HttpError';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

export const searchTargetLocation = async (location: string, signal?: AbortSignal) => {
  const params = new URLSearchParams({ name: location, count: '1' });

  const response = await fetch(`${GEO_URL}?${params.toString()}`, { signal });

  if (!response.ok) {
    throw new HttpError(response.status);
  }

  const data = (await response.json()) as LocationResponse;

  return data;
};

export const getLocationWeather = async (
  { latitude, longitude, units }: Pick<LocationResult, 'latitude' | 'longitude'> & { units: Units },
  signal?: AbortSignal,
) => {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,weather_code,apparent_temperature,uv_index,relative_humidity_2m,cloud_cover',
    temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
  });

  const response = await fetch(`${WEATHER_URL}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new HttpError(response.status);
  }

  const data = (await response.json()) as WeatherResponse;

  return data;
};
