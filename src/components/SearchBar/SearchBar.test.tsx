import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { SearchParams } from '@/hooks/useLocationWeather';
import { SearchBar } from './SearchBar';

const setup = () => {
  const onSearch = vi.fn<(params: SearchParams) => void>();
  const user = userEvent.setup();

  render(<SearchBar onSearch={onSearch} />);

  const input = screen.getByPlaceholderText('Location');
  const searchButton = screen.getByRole('button', { name: 'Search' });

  return { onSearch, user, input, searchButton };
};

describe('SearchBar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders the location input', () => {
      setup();

      expect(screen.getByPlaceholderText('Location')).toBeInTheDocument();
    });

    it('renders the Search button', () => {
      setup();

      expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
    });

    it('renders the units selector', () => {
      setup();

      expect(screen.getByText(/metric/iu)).toBeInTheDocument();
    });

    it('renders the input as type="search"', () => {
      const { input } = setup();

      expect(input).toHaveAttribute('type', 'search');
    });
  });

  describe('input behavior', () => {
    it('updates the input value when the user types', async () => {
      const { user, input } = setup();

      await user.type(input, 'Moscow');

      expect(input).toHaveValue('Moscow');
    });
  });

  describe('Search button disabled state', () => {
    it('is disabled when the input is empty', () => {
      const { searchButton } = setup();

      expect(searchButton).toBeDisabled();
    });

    it('is disabled when the input contains only whitespace', async () => {
      const { user, input, searchButton } = setup();

      await user.type(input, '   ');

      expect(searchButton).toBeDisabled();
    });

    it('becomes enabled when the user types a non-empty query', async () => {
      const { user, input, searchButton } = setup();

      await user.type(input, 'Moscow');

      expect(searchButton).toBeEnabled();
    });

    it('becomes disabled again when the query is cleared', async () => {
      const { user, input, searchButton } = setup();

      await user.type(input, 'Moscow');
      expect(searchButton).toBeEnabled();

      await user.clear(input);

      expect(searchButton).toBeDisabled();
    });
  });

  describe('submit', () => {
    it('calls onSearch with trimmed location and metric units by default', async () => {
      const { user, input, searchButton, onSearch } = setup();

      await user.type(input, '  Moscow  ');
      await user.click(searchButton);

      expect(onSearch).toHaveBeenCalledTimes(1);
      expect(onSearch).toHaveBeenCalledWith({ location: 'Moscow', units: 'metric' });
    });

    it('submits on Enter key press inside the input', async () => {
      const { user, input, onSearch } = setup();

      await user.type(input, 'Moscow{Enter}');

      expect(onSearch).toHaveBeenCalledTimes(1);
      expect(onSearch).toHaveBeenCalledWith({ location: 'Moscow', units: 'metric' });
    });

    it('does not call onSearch when submitting an empty query', async () => {
      const { user, input, onSearch } = setup();

      await user.type(input, '   ');
      await user.type(input, '{Enter}');

      expect(onSearch).not.toHaveBeenCalled();
    });

    it('trims leading and trailing whitespace from the location', async () => {
      const { user, input, searchButton, onSearch } = setup();

      await user.type(input, '   Saint Petersburg   ');
      await user.click(searchButton);

      expect(onSearch).toHaveBeenCalledWith({ location: 'Saint Petersburg', units: 'metric' });
    });

    it('preserves inner spaces in the location', async () => {
      const { user, input, searchButton, onSearch } = setup();

      await user.type(input, 'New York');
      await user.click(searchButton);

      expect(onSearch).toHaveBeenCalledWith({ location: 'New York', units: 'metric' });
    });

    it('prevents the default form submission', async () => {
      const { user, input, onSearch } = setup();

      await user.type(input, 'Moscow');

      const form = input.closest('form') as HTMLFormElement;
      const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
      const preventDefaultSpy = vi.spyOn(submitEvent, 'preventDefault');

      form.dispatchEvent(submitEvent);

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(onSearch).toHaveBeenCalledTimes(1);
    });
  });

  describe('units', () => {
    it('submits the selected units', async () => {
      const { user, input, searchButton, onSearch } = setup();

      await user.type(input, 'Moscow');
      await user.click(screen.getByText(/imperial/iu));
      await user.click(searchButton);

      expect(onSearch).toHaveBeenCalledWith({ location: 'Moscow', units: 'imperial' });
    });
  });
});
