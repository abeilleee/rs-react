import { HttpError } from '@/api/HttpError';
import type { WeatherResponse } from '@/types';
import { getLocationWeather, searchTargetLocation } from './api';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

describe('searchTargetLocation', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('builds URL with name and count=1', async () => {
    const mockResponse = { results: [] };
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify(mockResponse), { status: 200 }));

    await searchTargetLocation('London');

    expect(fetch).toHaveBeenCalledTimes(1);
    const calledUrl = vi.mocked(fetch).mock.calls[0][0] as string;
    const url = new URL(calledUrl);
    expect(url.origin + url.pathname).toBe(GEO_URL);
    expect(url.searchParams.get('name')).toBe('London');
    expect(url.searchParams.get('count')).toBe('1');
  });

  it('passes AbortSignal to fetch', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ results: [] }), { status: 200 }),
    );
    const controller = new AbortController();

    await searchTargetLocation('London', controller.signal);

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ signal: controller.signal }),
    );
  });

  it('throws HttpError on non-ok response', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 500 }));

    await expect(searchTargetLocation('London')).rejects.toBeInstanceOf(HttpError);
    await expect(searchTargetLocation('London')).rejects.toMatchObject({ status: 500 });
  });

  it('returns parsed JSON', async () => {
    const mockResponse = {
      results: [{ id: 1, name: 'London', latitude: 51.5, longitude: -0.12 }],
    };
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify(mockResponse), { status: 200 }));

    const result = await searchTargetLocation('London');
    expect(result).toEqual(mockResponse);
  });
});

describe('getLocationWeather', () => {
  const coords = { latitude: 51.5, longitude: -0.12, units: 'metric' as const };

  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('builds URL with coords, current fields and metric units', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({} as WeatherResponse), { status: 200 }),
    );

    await getLocationWeather(coords);

    const url = new URL(vi.mocked(fetch).mock.calls[0][0] as string);
    expect(url.origin + url.pathname).toBe(WEATHER_URL);
    expect(url.searchParams.get('latitude')).toBe('51.5');
    expect(url.searchParams.get('longitude')).toBe('-0.12');
    expect(url.searchParams.get('temperature_unit')).toBe('celsius');
    expect(url.searchParams.get('current')).toContain('temperature_2m');
    expect(url.searchParams.get('current')).toContain('weather_code');
    expect(url.searchParams.get('current')).toContain('apparent_temperature');
    expect(url.searchParams.get('current')).toContain('uv_index');
    expect(url.searchParams.get('current')).toContain('relative_humidity_2m');
    expect(url.searchParams.get('current')).toContain('cloud_cover');
  });

  it('uses fahrenheit for imperial units', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({} as WeatherResponse), { status: 200 }),
    );

    await getLocationWeather({ ...coords, units: 'imperial' });

    const url = new URL(vi.mocked(fetch).mock.calls[0][0] as string);
    expect(url.searchParams.get('temperature_unit')).toBe('fahrenheit');
  });

  it('passes AbortSignal to fetch', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({} as WeatherResponse), { status: 200 }),
    );
    const controller = new AbortController();

    await getLocationWeather(coords, controller.signal);

    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ signal: controller.signal }),
    );
  });

  it('throws HttpError on non-ok response', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 429 }));

    await expect(getLocationWeather(coords)).rejects.toBeInstanceOf(HttpError);
    await expect(getLocationWeather(coords)).rejects.toMatchObject({ status: 429 });
  });
});
