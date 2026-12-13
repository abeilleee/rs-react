import { render, screen } from '@testing-library/react';
import { WeatherCard } from './WeatherCard';
import type { Weather } from '@/types';

const createData = (overrides: Partial<Weather> = {}): Weather => ({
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
  ...overrides,
});

describe('WeatherCard', () => {
  describe('city heading', () => {
    it('renders the city name capitalized', () => {
      render(<WeatherCard city="moscow" data={createData()} />);

      expect(screen.getByText('Moscow')).toBeInTheDocument();
    });

    it('capitalizes the first letter and lowercases the rest', () => {
      render(<WeatherCard city="nEW yORK" data={createData()} />);

      expect(screen.getByText('New york')).toBeInTheDocument();
    });

    it('handles an empty city string', () => {
      render(<WeatherCard city="" data={createData()} />);

      expect(screen.getByText('', { selector: 'p' })).toBeInTheDocument();
    });
  });

  describe('rows rendering', () => {
    it('renders all six rows', () => {
      render(<WeatherCard city="Moscow" data={createData()} />);

      expect(screen.getByText('Temp')).toBeInTheDocument();
      expect(screen.getByText('Feels like')).toBeInTheDocument();
      expect(screen.getByText('Description')).toBeInTheDocument();
      expect(screen.getByText('Humidity')).toBeInTheDocument();
      expect(screen.getByText('Cloud cover')).toBeInTheDocument();
      expect(screen.getByText('Uv index')).toBeInTheDocument();
    });

    it('renders temperature with units', () => {
      render(<WeatherCard city="Moscow" data={createData()} />);

      expect(screen.getByText('21.5 °C')).toBeInTheDocument();
    });

    it('renders apparent temperature with units', () => {
      render(<WeatherCard city="Moscow" data={createData()} />);

      expect(screen.getByText('20.1 °C')).toBeInTheDocument();
    });

    it('renders the description as-is', () => {
      render(<WeatherCard city="Moscow" data={createData({ description: 'Light rain' })} />);

      expect(screen.getByText('Light rain')).toBeInTheDocument();
    });

    it('renders humidity as a percentage', () => {
      render(<WeatherCard city="Moscow" data={createData()} />);

      expect(screen.getByText('65%')).toBeInTheDocument();
    });

    it('renders cloud cover as a percentage', () => {
      render(<WeatherCard city="Moscow" data={createData()} />);

      expect(screen.getByText('40%')).toBeInTheDocument();
    });

    it('renders uv_index as-is', () => {
      render(<WeatherCard city="Moscow" data={createData()} />);

      expect(screen.getByText('4.2')).toBeInTheDocument();
    });
  });

  describe('null fallbacks', () => {
    it('renders an em dash when relative_humidity_2m is null', () => {
      render(<WeatherCard city="Moscow" data={createData({ relative_humidity_2m: null })} />);

      const humidityRow = screen.getByText('Humidity').closest('div');
      expect(humidityRow).toHaveTextContent('—');
      expect(screen.queryByText('null%')).not.toBeInTheDocument();
    });

    it('renders an em dash when cloud_cover is null', () => {
      render(<WeatherCard city="Moscow" data={createData({ cloud_cover: null })} />);

      const cloudRow = screen.getByText('Cloud cover').closest('div');
      expect(cloudRow).toHaveTextContent('—');
      expect(screen.queryByText('null%')).not.toBeInTheDocument();
    });

    it('renders 0% (not an em dash) when humidity is 0', () => {
      render(<WeatherCard city="Moscow" data={createData({ relative_humidity_2m: 0 })} />);

      const humidityRow = screen.getByText('Humidity').closest('div');
      expect(humidityRow).toHaveTextContent('0%');
    });

    it('renders 0% (not an em dash) when cloud cover is 0', () => {
      render(<WeatherCard city="Moscow" data={createData({ cloud_cover: 0 })} />);

      const cloudRow = screen.getByText('Cloud cover').closest('div');
      expect(cloudRow).toHaveTextContent('0%');
    });
  });

  describe('Save button', () => {
    it('renders the Save button', () => {
      render(<WeatherCard city="Moscow" data={createData()} />);

      expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    });
  });

  describe('edge values', () => {
    it('renders negative temperatures', () => {
      render(
        <WeatherCard
          city="Moscow"
          data={createData({ temp: -25.4, apparent_temperature: -31.2 })}
        />,
      );

      expect(screen.getByText('-25.4 °C')).toBeInTheDocument();
      expect(screen.getByText('-31.2 °C')).toBeInTheDocument();
    });

    it('renders a zero uv_index', () => {
      render(<WeatherCard city="Moscow" data={createData({ uv_index: 0 })} />);

      expect(screen.getByText('0')).toBeInTheDocument();
    });
  });
});
