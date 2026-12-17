import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getLocationWeather } from '@/api/api';
import { mapWeatherResponse } from '@/utils/mapWeatherResponse';
import { getErrorMsg } from '@/utils/getErrorMsg';
import type {
  CurrentWeather,
  CurrentWeatherUnits,
  SavedLocation,
  Weather,
  WeatherResponse,
} from '@/types';
import { SavedLocationItem, rows } from './SavedLocationItem';

vi.mock('@/api/api', () => ({
  getLocationWeather: vi.fn(),
}));
vi.mock('@/utils/mapWeatherResponse', () => ({
  mapWeatherResponse: vi.fn(),
}));
vi.mock('@/utils/getErrorMsg', () => ({
  getErrorMsg: vi.fn(),
}));

const weather: Weather = {
  temp: 20,
  temp_units: '°C',
  apparent_temperature: 18,
  relative_humidity_2m: 50,
  cloud_cover: 10,
  uv_index: 3,
  fetchedAt: 1700000000000,
} as Weather;

const weatherResponse: WeatherResponse = {
  current: {
    temperature_2m: 20,
    apparent_temperature: 18,
    relative_humidity_2m: 50,
    cloud_cover: 10,
    uv_index: 3,
    weather_code: 0,
  } as CurrentWeather,
  current_units: {
    temperature_2m: '°C',
    apparent_temperature: '°C',
  } as CurrentWeatherUnits,
} as WeatherResponse;

const baseLocation: SavedLocation = {
  id: 'a',
  name: 'london',
  latitude: 51.5,
  longitude: -0.1,
  units: 'metric',
  status: 'success',
  weather,
};

interface Props {
  location: SavedLocation;
  onRemove: (payload: { id: string }) => void;
  onRefetch: (payload: { id: string }) => void;
  onFetchSuccess: (payload: { id: string; weather: Weather }) => void;
  onFetchError: (payload: { id: string; error: string }) => void;
}

const makeProps = (overrides: Partial<SavedLocation> = {}): Props => ({
  location: { ...baseLocation, ...overrides },
  onRemove: vi.fn(),
  onRefetch: vi.fn(),
  onFetchSuccess: vi.fn(),
  onFetchError: vi.fn(),
});

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getLocationWeather).mockReturnValue(new Promise(() => {}));
  vi.mocked(getErrorMsg).mockReturnValue(null);
  vi.mocked(mapWeatherResponse).mockReturnValue(weather);
});

describe('rows', () => {
  it('builds the expected weather rows', () => {
    expect(rows(weather)).toEqual([
      { label: 'Feels', value: '18 °C' },
      { label: 'Humidity', value: '50%' },
      { label: 'Cloud', value: '10%' },
      { label: 'UV', value: 3 },
    ]);
  });

  it('uses em dash when humidity and cloud are null', () => {
    const w: Weather = { ...weather, relative_humidity_2m: null, cloud_cover: null };
    expect(rows(w)).toEqual([
      { label: 'Feels', value: '18 °C' },
      { label: 'Humidity', value: '—' },
      { label: 'Cloud', value: '—' },
      { label: 'UV', value: 3 },
    ]);
  });
});

describe('SavedLocationItem', () => {
  it('renders skeleton when status is loading', () => {
    const props = makeProps({ status: 'loading' });
    render(<SavedLocationItem {...props} />);

    expect(document.querySelector('[aria-busy="true"]')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('renders name, temperature, updated time and details on success', () => {
    const props = makeProps();
    render(<SavedLocationItem {...props} />);

    expect(screen.getByRole('heading', { name: /London/iu })).toBeInTheDocument();
    expect(screen.getByText(/20 °C/u)).toBeInTheDocument();
    expect(screen.getByText(/Updated/u)).toBeInTheDocument();
    expect(screen.getByText('Humidity')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
  });

  it('renders error message when status is error', () => {
    const props = makeProps({ status: 'error', error: 'Network error' });
    render(<SavedLocationItem {...props} />);
    expect(screen.getByText('Network error')).toBeInTheDocument();
  });

  it('falls back to default error message when error is missing', () => {
    const props = makeProps({ status: 'error', error: undefined });
    render(<SavedLocationItem {...props} />);
    expect(screen.getByText('Failed to load')).toBeInTheDocument();
  });

  it('calls onRefetch with id when Update clicked', async () => {
    const user = userEvent.setup();
    const props = makeProps();
    render(<SavedLocationItem {...props} />);

    await user.click(screen.getByRole('button', { name: /Update weather for london/iu }));
    expect(props.onRefetch).toHaveBeenCalledWith({ id: 'a' });
  });

  it('calls onRemove with id when Remove clicked', async () => {
    const user = userEvent.setup();
    const props = makeProps();
    render(<SavedLocationItem {...props} />);

    await user.click(screen.getByRole('button', { name: /Remove london/iu }));
    expect(props.onRemove).toHaveBeenCalledWith({ id: 'a' });
  });

  it('fetches weather when status is loading and reports success', async () => {
    vi.mocked(getLocationWeather).mockResolvedValue(weatherResponse);
    vi.mocked(mapWeatherResponse).mockReturnValue(weather);

    const props = makeProps({ status: 'loading' });
    render(<SavedLocationItem {...props} />);

    await waitFor(() =>
      expect(getLocationWeather).toHaveBeenCalledWith(
        { latitude: 51.5, longitude: -0.1, units: 'metric' },
        expect.any(AbortSignal),
      ),
    );
    await waitFor(() => expect(props.onFetchSuccess).toHaveBeenCalledWith({ id: 'a', weather }));
  });

  it('reports error when fetch fails', async () => {
    vi.mocked(getLocationWeather).mockRejectedValue(new Error('boom'));
    vi.mocked(getErrorMsg).mockReturnValue('Network error');

    const props = makeProps({ status: 'loading' });
    render(<SavedLocationItem {...props} />);

    await waitFor(() =>
      expect(props.onFetchError).toHaveBeenCalledWith({ id: 'a', error: 'Network error' }),
    );
  });

  it('ignores aborted fetch (getErrorMsg returns null)', async () => {
    vi.mocked(getLocationWeather).mockRejectedValue(new Error('abort'));
    vi.mocked(getErrorMsg).mockReturnValue(null);

    const props = makeProps({ status: 'loading' });
    render(<SavedLocationItem {...props} />);

    await waitFor(() => expect(getLocationWeather).toHaveBeenCalled());
    expect(props.onFetchError).not.toHaveBeenCalled();
  });

  it('aborts the request on unmount', () => {
    vi.mocked(getLocationWeather).mockReturnValue(new Promise(() => {}));
    const props = makeProps({ status: 'loading' });
    const { unmount } = render(<SavedLocationItem {...props} />);

    const signal = vi.mocked(getLocationWeather).mock.calls[0]?.[1];
    expect(signal).toBeInstanceOf(AbortSignal);
    if (signal) expect(signal.aborted).toBe(false);

    unmount();
    if (signal) expect(signal.aborted).toBe(true);
  });
});
