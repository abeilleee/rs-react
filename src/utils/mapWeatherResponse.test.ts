import { getWeatherDescription } from '@/utils/getWeatherDescription';
import type { CurrentWeather, WeatherResponse } from '@/types';
import { mapWeatherResponse } from './mapWeatherResponse';

vi.mock('@/utils/getWeatherDescription', () => ({
  getWeatherDescription: vi.fn(),
}));

const mockedGetWeatherDescription = vi.mocked(getWeatherDescription);

const baseCurrent: CurrentWeather = {
  temperature_2m: 21.5,
  apparent_temperature: 20.1,
  uv_index: 4.2,
  relative_humidity_2m: 65,
  cloud_cover: 40,
  weather_code: 1,
  interval: 900,
  time: '2024-06-15T12:00',
};

const createMockResponse = (
  overrides: Partial<WeatherResponse> = {},
  currentOverrides: Partial<CurrentWeather> = {},
): WeatherResponse =>
  ({
    latitude: 55.7558,
    longitude: 37.6173,
    current_units: {
      temperature_2m: '°C',
    },
    current: { ...baseCurrent, ...currentOverrides },
    ...overrides,
  }) as WeatherResponse;

describe('mapWeatherResponse', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-06-15T12:00:00Z'));
    mockedGetWeatherDescription.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('basic mapping', () => {
    it('maps all fields from the response correctly', () => {
      mockedGetWeatherDescription.mockReturnValue('Mostly clear');

      const result = mapWeatherResponse(createMockResponse());

      expect(result).toEqual({
        temp: 21.5,
        description: 'Mostly clear',
        temp_units: '°C',
        apparent_temperature: 20.1,
        uv_index: 4.2,
        latitude: 55.7558,
        longitude: 37.6173,
        relative_humidity_2m: 65,
        cloud_cover: 40,
        code: 1,
        fetchedAt: Date.now(),
      });
    });

    it('sets fetchedAt to the current time', () => {
      mockedGetWeatherDescription.mockReturnValue('Clear');

      const result = mapWeatherResponse(createMockResponse());

      expect(result.fetchedAt).toBe(new Date('2024-06-15T12:00:00Z').getTime());
    });
  });

  describe('getWeatherDescription call', () => {
    it('calls getWeatherDescription with the weather_code from the response', () => {
      mockedGetWeatherDescription.mockReturnValue('Rain');

      mapWeatherResponse(createMockResponse({}, { weather_code: 63 }));

      expect(mockedGetWeatherDescription).toHaveBeenCalledTimes(1);
      expect(mockedGetWeatherDescription).toHaveBeenCalledWith(63);
    });
  });

  describe('description handling', () => {
    it('uses the description returned by getWeatherDescription', () => {
      mockedGetWeatherDescription.mockReturnValue('Cloudy');

      const result = mapWeatherResponse(createMockResponse());

      expect(result.description).toBe('Cloudy');
    });

    it('falls back to "-" when getWeatherDescription returns null', () => {
      mockedGetWeatherDescription.mockReturnValue(null as unknown as string);

      const result = mapWeatherResponse(createMockResponse());

      expect(result.description).toBe('-');
    });

    it('falls back to "-" when getWeatherDescription returns undefined', () => {
      mockedGetWeatherDescription.mockReturnValue(undefined as unknown as string);

      const result = mapWeatherResponse(createMockResponse());

      expect(result.description).toBe('-');
    });

    it('keeps an empty string as-is (?? does not catch empty strings)', () => {
      mockedGetWeatherDescription.mockReturnValue('');

      const result = mapWeatherResponse(createMockResponse());

      expect(result.description).toBe('');
    });
  });

  describe('nullable fields handling', () => {
    it('preserves undefined -> null for relative_humidity_2m', () => {
      mockedGetWeatherDescription.mockReturnValue('Clear');

      const current: Partial<CurrentWeather> = { ...baseCurrent };
      delete current.relative_humidity_2m;

      const result = mapWeatherResponse(createMockResponse({ current: current as CurrentWeather }));

      expect(result.relative_humidity_2m).toBeNull();
    });

    it('preserves undefined -> null for cloud_cover', () => {
      mockedGetWeatherDescription.mockReturnValue('Clear');

      const current: Partial<CurrentWeather> = { ...baseCurrent };
      delete current.cloud_cover;

      const result = mapWeatherResponse(createMockResponse({ current: current as CurrentWeather }));

      expect(result.cloud_cover).toBeNull();
    });

    it('maps explicit null in relative_humidity_2m to null in the result', () => {
      mockedGetWeatherDescription.mockReturnValue('Clear');

      const current = { ...baseCurrent, relative_humidity_2m: null } as unknown as CurrentWeather;
      const result = mapWeatherResponse({ ...createMockResponse(), current });

      expect(result.relative_humidity_2m).toBeNull();
    });

    it('maps explicit null in cloud_cover to null in the result', () => {
      mockedGetWeatherDescription.mockReturnValue('Clear');

      const current = { ...baseCurrent, cloud_cover: null } as unknown as CurrentWeather;
      const result = mapWeatherResponse({ ...createMockResponse(), current });

      expect(result.cloud_cover).toBeNull();
    });

    it('keeps 0 in cloud_cover (does not replace with null)', () => {
      mockedGetWeatherDescription.mockReturnValue('Clear');

      const result = mapWeatherResponse(createMockResponse({}, { cloud_cover: 0 }));

      expect(result.cloud_cover).toBe(0);
    });

    it('keeps 0 in relative_humidity_2m (does not replace with null)', () => {
      mockedGetWeatherDescription.mockReturnValue('Clear');

      const result = mapWeatherResponse(createMockResponse({}, { relative_humidity_2m: 0 }));

      expect(result.relative_humidity_2m).toBe(0);
    });
  });

  describe('edge values', () => {
    it('handles negative temperatures', () => {
      mockedGetWeatherDescription.mockReturnValue('Snow');

      const result = mapWeatherResponse(
        createMockResponse({}, { temperature_2m: -25.4, apparent_temperature: -31.2 }),
      );

      expect(result.temp).toBe(-25.4);
      expect(result.apparent_temperature).toBe(-31.2);
    });

    it('handles a zero uv_index', () => {
      mockedGetWeatherDescription.mockReturnValue('Overcast');

      const result = mapWeatherResponse(createMockResponse({}, { uv_index: 0 }));

      expect(result.uv_index).toBe(0);
    });

    it('handles negative coordinates (southern and western hemispheres)', () => {
      mockedGetWeatherDescription.mockReturnValue('Clear');

      const result = mapWeatherResponse(
        createMockResponse({ latitude: -33.8688, longitude: -70.6693 }),
      );

      expect(result.latitude).toBe(-33.8688);
      expect(result.longitude).toBe(-70.6693);
    });

    it('handles weather_code = 0', () => {
      mockedGetWeatherDescription.mockReturnValue('Clear');

      const result = mapWeatherResponse(createMockResponse({}, { weather_code: 0 }));

      expect(result.code).toBe(0);
      expect(mockedGetWeatherDescription).toHaveBeenCalledWith(0);
    });
  });

  describe('input immutability', () => {
    it('does not mutate the input response object', () => {
      mockedGetWeatherDescription.mockReturnValue('Clear');

      const response = createMockResponse();
      const snapshot = JSON.parse(JSON.stringify(response)) as WeatherResponse;

      mapWeatherResponse(response);

      expect(response).toEqual(snapshot);
    });
  });
});
