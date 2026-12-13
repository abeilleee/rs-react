import type { WeatherCardData } from '@/components/WeatherCard/WeatherCard';
import type { WeatherResponse } from '@/types';
import { getWeatherDescription } from '@/utils/getWeatherDescription';

export const mapWeatherResponse = (response: WeatherResponse): WeatherCardData => {
  const code = response.current.weather_code;
  const description = getWeatherDescription(code);

  return {
    temp: response.current.temperature_2m,
    description: description ?? '-',
    temp_units: response.current_units.temperature_2m,
    apparent_temperature: response.current.apparent_temperature,
    uv_index: response.current.uv_index,
    latitude: response.latitude,
    longitude: response.longitude,
    relative_humidity_2m: response.current.relative_humidity_2m ?? null,
    cloud_cover: response.current.cloud_cover ?? null,
    code,
    fetchedAt: Date.now(),
  };
};
