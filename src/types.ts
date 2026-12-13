export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface Weather {
  temp: number;
  description: string;
  temp_units: string;
  apparent_temperature: number;
  uv_index: number;
  relative_humidity_2m: number | null;
  cloud_cover: number | null;
  latitude: number;
  longitude: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  // per-location, chosen at search time
  units: Units;
  // per-item fetch lifecycle
  status: Status;
  // cached result
  weather?: Weather;
  error?: string;
}

export interface LocationResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
}

export interface LocationResponse {
  results: LocationResult[];
  generationtime_ms: number;
  error?: boolean;
  reason?: string;
}

export interface CurrentWeather {
  interval: number;
  temperature_2m: number;
  time: string;
  weather_code: number;
  apparent_temperature: number;
  uv_index: number;
  relative_humidity_2m: number;
  cloud_cover: number;
}

interface CurrentWeatherUnits {
  temperature_2m: string;
}

export interface WeatherResponse {
  current: CurrentWeather;
  current_units: CurrentWeatherUnits;
  latitude: number;
  longitude: number;
}
