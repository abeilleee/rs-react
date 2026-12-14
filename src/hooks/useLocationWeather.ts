import { useEffect, useRef, useState } from 'react';
import { getLocationWeather, searchTargetLocation } from '@/api/api';
import { mapWeatherResponse } from '@/utils/mapWeatherResponse';
import { getErrorMsg } from '@/utils/getErrorMsg';
import type { Units, Weather } from '@/types';

export interface SearchParams {
  location: string;
  units: Units;
}

type WeatherState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'empty'; location: string }
  | { status: 'error'; message: string }
  | { status: 'success'; data: Weather; location: string; latitude: number; longitude: number };

export const useLocationWeather = () => {
  const [params, setParams] = useState<SearchParams>({
    location: '',
    units: 'metric',
  });
  const [state, setState] = useState<WeatherState>({ status: 'idle' });

  // current request id (protection from outdated requests)
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (!params.location.trim()) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const currentRequestId = ++requestIdRef.current;

    const getWeather = async () => {
      const { location, units } = params;

      try {
        setState({ status: 'loading' });

        const { results } = await searchTargetLocation(location, signal);

        if (currentRequestId !== requestIdRef.current) {
          return;
        }

        if (!results || results.length === 0) {
          setState({ status: 'empty', location });

          return;
        }

        const { latitude, longitude } = results[0];
        const response = await getLocationWeather({ latitude, longitude, units }, signal);

        if (currentRequestId !== requestIdRef.current) {
          return;
        }

        const mapped = mapWeatherResponse(response);

        setState({ status: 'success', data: mapped, location, latitude, longitude });
      } catch (e: unknown) {
        const searchError = getErrorMsg(e);

        // ignore AbortError
        if (!searchError) {
          return;
        }

        if (currentRequestId === requestIdRef.current) {
          setState({ status: 'error', message: searchError });
        }
      }
    };

    getWeather();

    return () => controller.abort();
  }, [params]);

  return { state, setParams, params };
};
