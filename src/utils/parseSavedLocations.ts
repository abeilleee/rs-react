import type { SavedLocation } from '@/types';

export const parseSavedLocations = (raw: unknown): SavedLocation[] => {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.flatMap((item): SavedLocation[] => {
    if (typeof item !== 'object' || item === null) {
      return [];
    }

    const location = item as Partial<SavedLocation>;

    if (
      typeof location.id !== 'string' ||
      typeof location.name !== 'string' ||
      typeof location.latitude !== 'number' ||
      typeof location.longitude !== 'number' ||
      (location.units !== 'metric' && location.units !== 'imperial')
    ) {
      return [];
    }

    return [
      {
        id: location.id,
        name: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
        units: location.units,
        weather: location.weather,
        status: location.weather ? 'success' : 'idle',
        error: undefined,
      },
    ];
  });
};
