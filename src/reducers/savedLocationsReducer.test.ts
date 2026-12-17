import type { SavedLocation, Weather } from '@/types';
import { savedLocationsReducer } from './savedLocationsReducer';

const weather: Weather = {
  temp: 20,
  temp_units: '°C',
  apparent_temperature: 18,
  relative_humidity_2m: 50,
  cloud_cover: 10,
  uv_index: 3,
  fetchedAt: 1700000000000,
} as Weather;

const baseLocation: SavedLocation = {
  id: 'a',
  name: 'London',
  latitude: 51.5,
  longitude: -0.1,
  units: 'metric',
  status: 'success',
  weather,
};

const loadingLocation: SavedLocation = { ...baseLocation, status: 'loading' };

describe('savedLocationsReducer', () => {
  it('ADD prepends a new location with status success', () => {
    const payload = { ...baseLocation };
    const next = savedLocationsReducer([], { type: 'ADD', payload });
    expect(next).toEqual([{ ...payload, status: 'success' }]);
  });

  it('REMOVE filters out by id', () => {
    const other: SavedLocation = { ...baseLocation, id: 'b' };
    const next = savedLocationsReducer([baseLocation, other], {
      type: 'REMOVE',
      payload: { id: 'a' },
    });
    expect(next).toEqual([other]);
  });

  it('CLEAR_ALL returns empty array', () => {
    expect(savedLocationsReducer([baseLocation], { type: 'CLEAR_ALL' })).toEqual([]);
  });

  it('FETCH_START sets status loading and clears error', () => {
    const errored: SavedLocation = { ...baseLocation, status: 'error', error: 'boom' };
    const next = savedLocationsReducer([errored], {
      type: 'FETCH_START',
      payload: { id: 'a' },
    });
    expect(next[0]).toMatchObject({ status: 'loading', error: undefined });
  });

  it('FETCH_SUCCESS updates weather when status is loading', () => {
    const next = savedLocationsReducer([loadingLocation], {
      type: 'FETCH_SUCCESS',
      payload: { id: 'a', weather },
    });
    expect(next[0]).toMatchObject({ status: 'success', weather, error: undefined });
  });

  it('FETCH_SUCCESS is ignored when status is not loading', () => {
    const next = savedLocationsReducer([baseLocation], {
      type: 'FETCH_SUCCESS',
      payload: { id: 'a', weather },
    });
    expect(next[0]).toBe(baseLocation);
  });

  it('FETCH_ERROR sets error when status is loading', () => {
    const next = savedLocationsReducer([loadingLocation], {
      type: 'FETCH_ERROR',
      payload: { id: 'a', error: 'Network error' },
    });
    expect(next[0]).toMatchObject({ status: 'error', error: 'Network error' });
  });

  it('FETCH_ERROR is ignored when status is not loading', () => {
    const next = savedLocationsReducer([baseLocation], {
      type: 'FETCH_ERROR',
      payload: { id: 'a', error: 'Network error' },
    });
    expect(next[0]).toBe(baseLocation);
  });
});
