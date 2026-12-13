import { renderHook, act, waitFor } from '@testing-library/react';
import { getLocationWeather, searchTargetLocation } from '@/api/api';
import { mapWeatherResponse } from '@/utils/mapWeatherResponse';
import { getErrorMsg } from '@/utils/getErrorMsg';
import type { WeatherCardData } from '@/components/WeatherCard/WeatherCard';
import type { LocationResponse, WeatherResponse } from '@/types';
import { useLocationWeather } from './useLocationWeather';

vi.mock('@/api/api', () => ({
  searchTargetLocation: vi.fn(),
  getLocationWeather: vi.fn(),
}));

vi.mock('@/utils/mapWeatherResponse', () => ({
  mapWeatherResponse: vi.fn(),
}));

vi.mock('@/utils/getErrorMsg', () => ({
  getErrorMsg: vi.fn(),
}));

const mockedSearch = vi.mocked(searchTargetLocation);
const mockedGetWeather = vi.mocked(getLocationWeather);
const mockedMap = vi.mocked(mapWeatherResponse);
const mockedGetErrorMsg = vi.mocked(getErrorMsg);

const mappedData: WeatherCardData = {
  temp: 21.5,
  description: 'Mostly clear',
  temp_units: '°C',
  apparent_temperature: 20.1,
  uv_index: 4.2,
  relative_humidity_2m: 65,
  cloud_cover: 40,
  latitude: 55.7558,
  longitude: 37.6173,
  code: 1,
  fetchedAt: 1718452800000,
};

const createSearchResults = (overrides: Partial<LocationResponse> = {}): LocationResponse =>
  ({
    results: [{ latitude: 55.7558, longitude: 37.6173 }],
    generationtime_ms: 0.5,
    ...overrides,
  }) as LocationResponse;

const createWeatherResponse = (overrides: Partial<WeatherResponse> = {}): WeatherResponse =>
  ({
    latitude: 55.7558,
    longitude: 37.6173,
    current_units: { temperature_2m: '°C' },
    current: {
      temperature_2m: 21.5,
      apparent_temperature: 20.1,
      uv_index: 4.2,
      relative_humidity_2m: 65,
      cloud_cover: 40,
      weather_code: 1,
      interval: 900,
      time: '2024-06-15T12:00',
    },
    ...overrides,
  }) as WeatherResponse;

const flush = () => act(async () => {});

describe('useLocationWeather', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('initial state', () => {
    it('starts in idle state', () => {
      const { result } = renderHook(() => useLocationWeather());

      expect(result.current.state).toEqual({ status: 'idle' });
    });

    it('does not call the API on mount', () => {
      renderHook(() => useLocationWeather());

      expect(mockedSearch).not.toHaveBeenCalled();
      expect(mockedGetWeather).not.toHaveBeenCalled();
    });

    it('exposes setParams as a function', () => {
      const { result } = renderHook(() => useLocationWeather());

      expect(typeof result.current.setParams).toBe('function');
    });
  });

  describe('empty location', () => {
    it('does not call the API for an empty location', async () => {
      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: '', units: 'metric' });
      });

      await flush();

      expect(mockedSearch).not.toHaveBeenCalled();
      expect(result.current.state).toEqual({ status: 'idle' });
    });

    it('does not call the API for a whitespace-only location', async () => {
      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: '   ', units: 'metric' });
      });

      await flush();

      expect(mockedSearch).not.toHaveBeenCalled();
      expect(result.current.state).toEqual({ status: 'idle' });
    });
  });

  describe('successful flow', () => {
    it('transitions idle -> loading -> success with mapped data', async () => {
      mockedSearch.mockResolvedValue(createSearchResults());
      mockedGetWeather.mockResolvedValue(createWeatherResponse());
      mockedMap.mockReturnValue(mappedData);

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'Moscow', units: 'metric' });
      });

      expect(result.current.state).toEqual({ status: 'loading' });

      await waitFor(() => {
        expect(result.current.state).toEqual({
          status: 'success',
          data: mappedData,
          location: 'Moscow',
        });
      });
    });

    it('keeps the originally requested location in the success state', async () => {
      mockedSearch.mockResolvedValue(createSearchResults());
      mockedGetWeather.mockResolvedValue(createWeatherResponse());
      mockedMap.mockReturnValue(mappedData);

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'Saint Petersburg', units: 'metric' });
      });

      await waitFor(() => {
        expect(result.current.state).toEqual({
          status: 'success',
          data: mappedData,
          location: 'Saint Petersburg',
        });
      });
    });

    it('calls searchTargetLocation with the location and an AbortSignal', async () => {
      mockedSearch.mockResolvedValue(createSearchResults());
      mockedGetWeather.mockResolvedValue(createWeatherResponse());
      mockedMap.mockReturnValue(mappedData);

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'Moscow', units: 'metric' });
      });

      await waitFor(() => expect(mockedSearch).toHaveBeenCalledTimes(1));

      expect(mockedSearch).toHaveBeenCalledWith('Moscow', expect.any(AbortSignal));
    });

    it('calls getLocationWeather with coordinates from the first result and units', async () => {
      mockedSearch.mockResolvedValue(createSearchResults());
      mockedGetWeather.mockResolvedValue(createWeatherResponse());
      mockedMap.mockReturnValue(mappedData);

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'Moscow', units: 'imperial' });
      });

      await waitFor(() => expect(mockedGetWeather).toHaveBeenCalledTimes(1));

      expect(mockedGetWeather).toHaveBeenCalledWith(
        { latitude: 55.7558, longitude: 37.6173, units: 'imperial' },
        expect.any(AbortSignal),
      );
    });

    it('passes the weather response to mapWeatherResponse', async () => {
      const response = createWeatherResponse();
      mockedSearch.mockResolvedValue(createSearchResults());
      mockedGetWeather.mockResolvedValue(response);
      mockedMap.mockReturnValue(mappedData);

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'Moscow', units: 'metric' });
      });

      await waitFor(() => expect(mockedMap).toHaveBeenCalledWith(response));
    });
  });

  describe('empty results', () => {
    it('transitions to empty when results is an empty array', async () => {
      mockedSearch.mockResolvedValue(createSearchResults({ results: [] }));

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'Nowhere', units: 'metric' });
      });

      await waitFor(() => {
        expect(result.current.state).toEqual({ status: 'empty', location: 'Nowhere' });
      });

      expect(mockedGetWeather).not.toHaveBeenCalled();
    });

    it('transitions to empty when results is undefined', async () => {
      mockedSearch.mockResolvedValue(createSearchResults({ results: undefined }));

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'Nowhere', units: 'metric' });
      });

      await waitFor(() => {
        expect(result.current.state).toEqual({ status: 'empty', location: 'Nowhere' });
      });
    });
  });

  describe('error handling', () => {
    it('transitions to error with the message from getErrorMsg when search fails', async () => {
      const error = new Error('Network error');
      mockedSearch.mockRejectedValue(error);
      mockedGetErrorMsg.mockReturnValue('Network error');

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'Moscow', units: 'metric' });
      });

      await waitFor(() => {
        expect(result.current.state).toEqual({ status: 'error', message: 'Network error' });
      });

      expect(mockedGetErrorMsg).toHaveBeenCalledWith(error);
    });

    it('transitions to error when the weather request fails', async () => {
      const error = new Error('Weather failed');
      mockedSearch.mockResolvedValue(createSearchResults());
      mockedGetWeather.mockRejectedValue(error);
      mockedGetErrorMsg.mockReturnValue('Weather failed');

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'Moscow', units: 'metric' });
      });

      await waitFor(() => {
        expect(result.current.state).toEqual({ status: 'error', message: 'Weather failed' });
      });
    });

    it('ignores the error and stays in loading when getErrorMsg returns an empty string (AbortError)', async () => {
      mockedSearch.mockRejectedValue(new DOMException('Aborted', 'AbortError'));
      mockedGetErrorMsg.mockReturnValue('');

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'Moscow', units: 'metric' });
      });

      await flush();

      expect(result.current.state).toEqual({ status: 'loading' });
    });
  });

  describe('outdated request protection', () => {
    it('ignores the response of an outdated request when the location changes quickly', async () => {
      const holder: { resolve?: (value: LocationResponse) => void } = {};
      const firstPromise = new Promise<LocationResponse>((resolve) => {
        holder.resolve = resolve;
      });

      mockedSearch.mockReturnValueOnce(firstPromise);
      mockedSearch.mockResolvedValueOnce(createSearchResults());
      mockedGetWeather.mockResolvedValue(createWeatherResponse());
      mockedMap.mockReturnValue(mappedData);

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'First', units: 'metric' });
      });

      act(() => {
        result.current.setParams({ location: 'Second', units: 'metric' });
      });

      await waitFor(() => {
        expect(result.current.state).toEqual({
          status: 'success',
          data: mappedData,
          location: 'Second',
        });
      });

      await act(async () => {
        holder.resolve?.(createSearchResults());
        await firstPromise;
      });

      expect(result.current.state).toEqual({
        status: 'success',
        data: mappedData,
        location: 'Second',
      });
    });

    it('ignores an error from an outdated request', async () => {
      const holder: {
        resolve?: (value: LocationResponse) => void;
        reject?: (reason: unknown) => void;
      } = {};
      const firstPromise = new Promise<LocationResponse>((resolve, reject) => {
        holder.resolve = resolve;
        holder.reject = reject;
      });

      mockedSearch.mockReturnValueOnce(firstPromise);
      mockedSearch.mockResolvedValueOnce(createSearchResults());
      mockedGetWeather.mockResolvedValue(createWeatherResponse());
      mockedMap.mockReturnValue(mappedData);
      mockedGetErrorMsg.mockReturnValue('Stale error');

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'First', units: 'metric' });
      });

      act(() => {
        result.current.setParams({ location: 'Second', units: 'metric' });
      });

      await waitFor(() => {
        expect(result.current.state).toEqual({
          status: 'success',
          data: mappedData,
          location: 'Second',
        });
      });

      await act(async () => {
        holder.reject?.(new Error('Stale failure'));
        await firstPromise.catch(() => {});
      });

      expect(result.current.state).toEqual({
        status: 'success',
        data: mappedData,
        location: 'Second',
      });
    });

    it('aborts the previous request when params change', async () => {
      mockedSearch.mockResolvedValue(createSearchResults());
      mockedGetWeather.mockResolvedValue(createWeatherResponse());
      mockedMap.mockReturnValue(mappedData);

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'First', units: 'metric' });
      });

      await waitFor(() => expect(mockedSearch).toHaveBeenCalledTimes(1));

      const firstSignal = mockedSearch.mock.calls[0][1] as AbortSignal;

      act(() => {
        result.current.setParams({ location: 'Second', units: 'metric' });
      });

      await waitFor(() => expect(mockedSearch).toHaveBeenCalledTimes(2));

      expect(firstSignal.aborted).toBe(true);
    });
  });

  describe('units change', () => {
    it('re-fetches when only units change for the same location', async () => {
      mockedSearch.mockResolvedValue(createSearchResults());
      mockedGetWeather.mockResolvedValue(createWeatherResponse());
      mockedMap.mockReturnValue(mappedData);

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'Moscow', units: 'metric' });
      });

      await waitFor(() => expect(mockedGetWeather).toHaveBeenCalledTimes(1));

      act(() => {
        result.current.setParams({ location: 'Moscow', units: 'imperial' });
      });

      await waitFor(() => expect(mockedGetWeather).toHaveBeenCalledTimes(2));

      expect(mockedGetWeather).toHaveBeenLastCalledWith(
        { latitude: 55.7558, longitude: 37.6173, units: 'imperial' },
        expect.any(AbortSignal),
      );
    });
  });

  describe('re-request on location change', () => {
    it('calls searchTargetLocation again with the new location', async () => {
      mockedSearch.mockResolvedValue(createSearchResults());
      mockedGetWeather.mockResolvedValue(createWeatherResponse());
      mockedMap.mockReturnValue(mappedData);

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'First', units: 'metric' });
      });

      await waitFor(() => expect(mockedSearch).toHaveBeenCalledTimes(1));

      act(() => {
        result.current.setParams({ location: 'Second', units: 'metric' });
      });

      await waitFor(() => expect(mockedSearch).toHaveBeenCalledTimes(2));

      expect(mockedSearch).toHaveBeenLastCalledWith('Second', expect.any(AbortSignal));
    });

    it('goes back to loading during the second request', async () => {
      mockedSearch.mockResolvedValue(createSearchResults());
      mockedGetWeather.mockResolvedValue(createWeatherResponse());
      mockedMap.mockReturnValue(mappedData);

      const { result } = renderHook(() => useLocationWeather());

      act(() => {
        result.current.setParams({ location: 'First', units: 'metric' });
      });

      await waitFor(() => {
        expect(result.current.state).toEqual({
          status: 'success',
          data: mappedData,
          location: 'First',
        });
      });

      act(() => {
        result.current.setParams({ location: 'Second', units: 'metric' });
      });

      expect(result.current.state).toEqual({ status: 'loading' });

      await waitFor(() => {
        expect(result.current.state).toEqual({
          status: 'success',
          data: mappedData,
          location: 'Second',
        });
      });
    });
  });
});

describe('outdated request protection', () => {
  it('ignores the response of an outdated request when the location changes quickly', async () => {
    const holder: { resolve?: (value: LocationResponse) => void } = {};
    const firstPromise = new Promise<LocationResponse>((resolve) => {
      holder.resolve = resolve;
    });

    mockedSearch.mockReturnValueOnce(firstPromise);
    mockedSearch.mockResolvedValueOnce(createSearchResults());
    mockedGetWeather.mockResolvedValue(createWeatherResponse());
    mockedMap.mockReturnValue(mappedData);

    const { result } = renderHook(() => useLocationWeather());

    act(() => {
      result.current.setParams({ location: 'First', units: 'metric' });
    });

    act(() => {
      result.current.setParams({ location: 'Second', units: 'metric' });
    });

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'success',
        data: mappedData,
        location: 'Second',
      });
    });

    await act(async () => {
      holder.resolve?.(createSearchResults());
      await firstPromise;
    });

    expect(result.current.state).toEqual({
      status: 'success',
      data: mappedData,
      location: 'Second',
    });
  });

  it('ignores an outdated response after a successful search (second requestId check)', async () => {
    const holder: { resolve?: (value: WeatherResponse) => void } = {};
    const firstWeatherPromise = new Promise<WeatherResponse>((resolve) => {
      holder.resolve = resolve;
    });

    mockedSearch.mockResolvedValueOnce(createSearchResults());
    mockedGetWeather.mockReturnValueOnce(firstWeatherPromise);
    mockedSearch.mockResolvedValueOnce(createSearchResults());
    mockedGetWeather.mockResolvedValueOnce(createWeatherResponse());
    mockedMap.mockReturnValue(mappedData);

    const { result } = renderHook(() => useLocationWeather());

    act(() => {
      result.current.setParams({ location: 'First', units: 'metric' });
    });

    await waitFor(() => expect(mockedGetWeather).toHaveBeenCalledTimes(1));

    act(() => {
      result.current.setParams({ location: 'Second', units: 'metric' });
    });

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'success',
        data: mappedData,
        location: 'Second',
      });
    });

    await act(async () => {
      holder.resolve?.(createWeatherResponse());
      await firstWeatherPromise;
    });

    expect(result.current.state).toEqual({
      status: 'success',
      data: mappedData,
      location: 'Second',
    });
  });

  it('ignores an error from an outdated request', async () => {
    const holder: {
      resolve?: (value: LocationResponse) => void;
      reject?: (reason: unknown) => void;
    } = {};
    const firstPromise = new Promise<LocationResponse>((resolve, reject) => {
      holder.resolve = resolve;
      holder.reject = reject;
    });

    mockedSearch.mockReturnValueOnce(firstPromise);
    mockedSearch.mockResolvedValueOnce(createSearchResults());
    mockedGetWeather.mockResolvedValue(createWeatherResponse());
    mockedMap.mockReturnValue(mappedData);
    mockedGetErrorMsg.mockReturnValue('Stale error');

    const { result } = renderHook(() => useLocationWeather());

    act(() => {
      result.current.setParams({ location: 'First', units: 'metric' });
    });

    act(() => {
      result.current.setParams({ location: 'Second', units: 'metric' });
    });

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'success',
        data: mappedData,
        location: 'Second',
      });
    });

    await act(async () => {
      holder.reject?.(new Error('Stale failure'));
      await firstPromise.catch(() => {});
    });

    expect(result.current.state).toEqual({
      status: 'success',
      data: mappedData,
      location: 'Second',
    });
  });

  it('aborts the previous request when params change', async () => {
    mockedSearch.mockResolvedValue(createSearchResults());
    mockedGetWeather.mockResolvedValue(createWeatherResponse());
    mockedMap.mockReturnValue(mappedData);

    const { result } = renderHook(() => useLocationWeather());

    act(() => {
      result.current.setParams({ location: 'First', units: 'metric' });
    });

    await waitFor(() => expect(mockedSearch).toHaveBeenCalledTimes(1));

    const firstSignal = mockedSearch.mock.calls[0][1] as AbortSignal;

    act(() => {
      result.current.setParams({ location: 'Second', units: 'metric' });
    });

    await waitFor(() => expect(mockedSearch).toHaveBeenCalledTimes(2));

    expect(firstSignal.aborted).toBe(true);
  });
});
