import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { parseSavedLocations } from '@/utils/parseSavedLocations';
import type { SavedLocation, Weather } from '@/types';
import { useSavedLocations } from './useSavedLocations';

vi.mock('@/hooks/useLocalStorage');
vi.mock('@/utils/parseSavedLocations');

const mockUseLocalStorage = vi.mocked(useLocalStorage);
const mockParseSavedLocations = vi.mocked(parseSavedLocations);

const makeLocation = (overrides: Partial<SavedLocation> = {}): SavedLocation => ({
  id: '1',
  name: 'Moscow',
  latitude: 55.75,
  longitude: 37.62,
  units: 'metric',
  status: 'idle',
  ...overrides,
});

describe('useSavedLocations', () => {
  const setStored = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseLocalStorage.mockReturnValue([[], setStored]);
    mockParseSavedLocations.mockReturnValue([]);
  });

  it('returns initial locations from parsed storage', () => {
    const stored: SavedLocation[] = [makeLocation()];
    const parsed: SavedLocation[] = [makeLocation()];
    mockUseLocalStorage.mockReturnValue([stored, setStored]);
    mockParseSavedLocations.mockReturnValue(parsed);

    const { result } = renderHook(() => useSavedLocations());

    expect(mockParseSavedLocations).toHaveBeenCalledWith(stored);
    expect(result.current.locations).toEqual(parsed);
  });

  it('add appends a location with generated id', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.add({
        name: 'Paris',
        latitude: 48.85,
        longitude: 2.35,
        units: 'metric',
      });
    });

    expect(result.current.locations).toHaveLength(1);
    expect(result.current.locations[0]).toMatchObject({
      name: 'Paris',
      latitude: 48.85,
      longitude: 2.35,
      units: 'metric',
    });
    expect(result.current.locations[0].id).toEqual(expect.any(String));
  });

  it('remove deletes location by id', () => {
    const parsed = [makeLocation({ id: '1' }), makeLocation({ id: '2', name: 'Paris' })];
    mockParseSavedLocations.mockReturnValue(parsed);

    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.remove({ id: '1' });
    });

    expect(result.current.locations).toEqual([makeLocation({ id: '2', name: 'Paris' })]);
  });

  it('clear removes all locations', () => {
    const parsed = [makeLocation()];
    mockParseSavedLocations.mockReturnValue(parsed);

    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.clear();
    });

    expect(result.current.locations).toEqual([]);
  });

  it('refetch marks location as loading', () => {
    const parsed = [makeLocation({ status: 'idle' })];
    mockParseSavedLocations.mockReturnValue(parsed);

    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.refetch({ id: '1' });
    });

    expect(result.current.locations[0].status).toBe('loading');
  });

  it('onFetchSuccess stores weather and sets status', () => {
    const parsed = [makeLocation({ status: 'loading' })];
    mockParseSavedLocations.mockReturnValue(parsed);
    const weather: Weather = {
      temp: 20,
      description: 'clear',
      temp_units: '°C',
      apparent_temperature: 19,
      uv_index: 3,
      relative_humidity_2m: 50,
      cloud_cover: 10,
      code: 0,
      fetchedAt: Date.now(),
    };

    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.onFetchSuccess({ id: '1', weather });
    });

    expect(result.current.locations[0]).toMatchObject({
      status: 'success',
      weather,
    });
  });

  it('onFetchError stores error and sets status', () => {
    const parsed = [makeLocation({ status: 'loading' })];
    mockParseSavedLocations.mockReturnValue(parsed);

    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.onFetchError({ id: '1', error: 'fail' });
    });

    expect(result.current.locations[0]).toMatchObject({
      status: 'error',
      error: 'fail',
    });
  });

  it('persists state to localStorage on change', () => {
    const parsed = [makeLocation()];
    mockParseSavedLocations.mockReturnValue(parsed);

    renderHook(() => useSavedLocations());

    expect(setStored).toHaveBeenCalledWith(parsed);
  });
});
