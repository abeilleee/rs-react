import type { SavedLocation, Weather } from '@/types';
import { parseSavedLocations } from './parseSavedLocations';

const validWeather: Weather = {
  temp: 21.5,
  description: 'Mostly clear',
  temp_units: '°C',
  apparent_temperature: 20.1,
  uv_index: 4.2,
  relative_humidity_2m: 65,
  cloud_cover: 40,
  code: 1,
  fetchedAt: 1718452800000,
};

const validLocation: SavedLocation = {
  id: 'loc-1',
  name: 'Moscow',
  latitude: 55.7558,
  longitude: 37.6173,
  units: 'metric',
  status: 'success',
  weather: validWeather,
};

describe('parseSavedLocations', () => {
  describe('invalid top-level input', () => {
    it('returns [] for null', () => {
      expect(parseSavedLocations(null)).toEqual([]);
    });

    it('returns [] for undefined', () => {
      expect(parseSavedLocations(null)).toEqual([]);
    });

    it('returns [] for a primitive', () => {
      expect(parseSavedLocations(42)).toEqual([]);
      expect(parseSavedLocations('string')).toEqual([]);
      expect(parseSavedLocations(true)).toEqual([]);
    });

    it('returns [] for an object (not an array)', () => {
      expect(parseSavedLocations({ id: 'x' })).toEqual([]);
    });

    it('returns [] for an empty array', () => {
      expect(parseSavedLocations([])).toEqual([]);
    });
  });

  describe('invalid items inside the array', () => {
    it('skips null items', () => {
      expect(parseSavedLocations([null])).toEqual([]);
    });

    it('skips primitive items', () => {
      expect(parseSavedLocations([42, 'x', true])).toEqual([]);
    });

    it('skips items without id', () => {
      const { id: _id, ...withoutId } = validLocation;
      expect(parseSavedLocations([withoutId])).toEqual([]);
    });

    it('skips items with non-string id', () => {
      expect(parseSavedLocations([{ ...validLocation, id: 1 }])).toEqual([]);
    });

    it('skips items without name', () => {
      const { name: _name, ...withoutName } = validLocation;
      expect(parseSavedLocations([withoutName])).toEqual([]);
    });

    it('skips items with non-string name', () => {
      expect(parseSavedLocations([{ ...validLocation, name: 1 }])).toEqual([]);
    });

    it('skips items with non-number latitude', () => {
      expect(parseSavedLocations([{ ...validLocation, latitude: '55' }])).toEqual([]);
    });

    it('skips items with non-number longitude', () => {
      expect(parseSavedLocations([{ ...validLocation, longitude: null }])).toEqual([]);
    });

    it('skips items with invalid units', () => {
      expect(parseSavedLocations([{ ...validLocation, units: 'kelvin' }])).toEqual([]);
    });

    it('skips items with missing units', () => {
      const { units: _units, ...withoutUnits } = validLocation;
      expect(parseSavedLocations([withoutUnits])).toEqual([]);
    });
  });

  describe('valid items', () => {
    it('parses a valid location with weather', () => {
      const result = parseSavedLocations([validLocation]);

      expect(result).toEqual([
        {
          id: 'loc-1',
          name: 'Moscow',
          latitude: 55.7558,
          longitude: 37.6173,
          units: 'metric',
          weather: validWeather,
          status: 'success',
          error: undefined,
        },
      ]);
    });

    it('parses a valid location without weather and sets status to "idle"', () => {
      const { weather: _weather, ...withoutWeather } = validLocation;

      const result = parseSavedLocations([withoutWeather]);

      expect(result).toHaveLength(1);
      expect(result[0].status).toBe('idle');
      expect(result[0].weather).toBeUndefined();
    });

    it('accepts imperial units', () => {
      const result = parseSavedLocations([{ ...validLocation, units: 'imperial' }]);

      expect(result[0].units).toBe('imperial');
    });

    it('keeps negative coordinates', () => {
      const result = parseSavedLocations([
        { ...validLocation, latitude: -33.8688, longitude: -70.6693 },
      ]);

      expect(result[0].latitude).toBe(-33.8688);
      expect(result[0].longitude).toBe(-70.6693);
    });

    it('always sets error to undefined', () => {
      const result = parseSavedLocations([{ ...validLocation, error: 'stale error' }]);

      expect(result[0].error).toBeUndefined();
    });

    it('does not depend on the input status field', () => {
      const result = parseSavedLocations([{ ...validLocation, status: 'error' }]);

      expect(result[0].status).toBe('success');
    });
  });

  describe('mixed input (flatMap behaviour)', () => {
    it('keeps valid items and drops invalid ones', () => {
      const input = [
        validLocation,
        null,
        { id: 1 },
        { ...validLocation, id: 'loc-2', name: 'Paris' },
        'garbage',
      ];

      const result = parseSavedLocations(input);

      expect(result).toHaveLength(2);
      expect(result.map((l) => l.id)).toEqual(['loc-1', 'loc-2']);
    });

    it('preserves the original order of valid items', () => {
      const input = [
        { ...validLocation, id: 'a' },
        null,
        { ...validLocation, id: 'b' },
        { ...validLocation, id: 'c' },
      ];

      expect(parseSavedLocations(input).map((l) => l.id)).toEqual(['a', 'b', 'c']);
    });
  });

  describe('immutability', () => {
    it('does not mutate the input array or items', () => {
      const input = [{ ...validLocation }];
      const snapshot = structuredClone(input);

      parseSavedLocations(input);

      expect(input).toEqual(snapshot);
    });

    it('returns a new array, not the same reference', () => {
      const input = [validLocation];

      const result = parseSavedLocations(input);

      expect(result).not.toBe(input);
    });
  });
});
