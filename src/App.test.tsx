import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { App } from './App';

type WeatherState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'empty'; location: string }
  | { status: 'error'; message: string }
  | {
      status: 'success';
      data: { temp: number };
      location: string;
      latitude: number;
      longitude: number;
    };

type SearchParams = { location: string; units: 'metric' | 'imperial' };

const mockSetParams = vi.fn<(params: SearchParams) => void>();
const mockAdd = vi.fn<(location: string) => void>();
const mockRemove = vi.fn<(location: string) => void>();
const mockClear = vi.fn<() => void>();
const mockRefetch = vi.fn<(location: string) => void>();
const mockOnFetchSuccess = vi.fn<(location: string) => void>();
const mockOnFetchError = vi.fn<(location: string) => void>();

let weatherState: WeatherState;
let savedLocations: string[] = [];

vi.mock('@/hooks/useLocationWeather', () => ({
  useLocationWeather: () => ({
    state: weatherState,
    params: { location: 'London', units: 'metric' } as SearchParams,
    setParams: mockSetParams,
  }),
}));

vi.mock('@/hooks/useSavedLocations', () => ({
  useSavedLocations: () => ({
    add: mockAdd,
    remove: mockRemove,
    clear: mockClear,
    refetch: mockRefetch,
    onFetchSuccess: mockOnFetchSuccess,
    onFetchError: mockOnFetchError,
    locations: savedLocations,
  }),
}));

vi.mock('@/components/Header', () => ({
  Header: () => <header>Header</header>,
}));

vi.mock('@/components/SearchBar', () => ({
  SearchBar: ({ onSearch }: { onSearch: (params: SearchParams) => void }) => (
    <button type="button" onClick={() => onSearch({ location: 'Paris', units: 'metric' })}>
      Search
    </button>
  ),
}));

vi.mock('@/components/Section', () => ({
  Section: ({
    title,
    action,
    children,
  }: {
    title?: string;
    action?: ReactNode;
    children: ReactNode;
  }) => (
    <section>
      <h2>{title}</h2>
      {action}
      {children}
    </section>
  ),
}));

vi.mock('@/components/WeatherCard', () => ({
  WeatherCard: ({ city }: { city: string }) => <div>WeatherCard: {city}</div>,
}));

vi.mock('@/components/StateMessage', () => ({
  StateMessage: ({ message, variant }: { message: string; variant?: 'placeholder' | 'error' }) => (
    <div role={variant === 'error' ? 'alert' : undefined}>{message}</div>
  ),
}));

vi.mock('@/components/WeatherCardSkeleton', () => ({
  WeatherCardSkeleton: () => <div>Loading skeleton</div>,
}));

vi.mock('@/components/SavedLocationItem', () => ({
  SavedLocationItem: ({ location }: { location: string }) => <div>Saved: {location}</div>,
}));

vi.mock('@/components/Button', () => ({
  Button: ({
    children,
    ...rest
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode }) => (
    <button type="button" {...rest}>
      {children}
    </button>
  ),
}));

vi.mock('@/components/Footer', () => ({
  Footer: () => <footer>Footer</footer>,
}));

vi.mock('./icons/trash-icon', () => ({
  TrashIcon: () => <span>trash</span>,
}));

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    weatherState = { status: 'idle' };
    savedLocations = [];
  });

  it('renders header and footer', () => {
    render(<App />);
    expect(screen.getByText('Header')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });

  it('renders both sections', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Search result' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Saved locations' })).toBeInTheDocument();
  });

  it('shows idle message when status is idle', () => {
    weatherState = { status: 'idle' };
    render(<App />);
    expect(screen.getByText(/Search for a location above/u)).toBeInTheDocument();
  });

  it('shows skeleton when status is loading', () => {
    weatherState = { status: 'loading' };
    render(<App />);
    expect(screen.getByText('Loading skeleton')).toBeInTheDocument();
  });

  it('shows error message when status is error', () => {
    weatherState = { status: 'error', message: 'Network failed' };
    render(<App />);
    expect(screen.getByRole('alert')).toHaveTextContent('Network failed');
  });

  it('shows empty message with location name when status is empty', () => {
    weatherState = { status: 'empty', location: 'London' };
    render(<App />);
    expect(screen.getByText(/London/u)).toBeInTheDocument();
  });

  it('shows weather card when status is success', () => {
    weatherState = {
      status: 'success',
      data: { temp: 20 },
      location: 'London',
      latitude: 51.5,
      longitude: -0.1,
    };
    render(<App />);
    expect(screen.getByText('WeatherCard: London')).toBeInTheDocument();
  });

  it('shows empty saved locations message when no locations', () => {
    savedLocations = [];
    render(<App />);
    expect(screen.getByText(/No saved locations yet/u)).toBeInTheDocument();
  });

  it('renders saved location items when locations exist', () => {
    savedLocations = ['Paris', 'Berlin'];
    render(<App />);
    expect(screen.getByText('Saved: Paris')).toBeInTheDocument();
    expect(screen.getByText('Saved: Berlin')).toBeInTheDocument();
  });

  it('does not show clear button when there are no saved locations', () => {
    savedLocations = [];
    render(<App />);
    expect(screen.queryByTitle('Clear all')).not.toBeInTheDocument();
  });

  it('shows clear button when saved locations exist and calls clear on click', async () => {
    const user = userEvent.setup();
    savedLocations = ['Paris'];
    render(<App />);

    const clearBtn = screen.getByTitle('Clear all');
    expect(clearBtn).toBeInTheDocument();

    await user.click(clearBtn);
    expect(mockClear).toHaveBeenCalledTimes(1);
  });

  it('calls setParams when search is triggered', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(mockSetParams).toHaveBeenCalledWith({ location: 'Paris', units: 'metric' });
  });
});
