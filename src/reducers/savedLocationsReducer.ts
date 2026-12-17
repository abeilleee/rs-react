import type { SavedLocation, Weather } from '@/types';

export type AddLocationPayload = Omit<SavedLocation, 'status' | 'error'>;

export type Action =
  | {
      type: 'ADD';
      payload: AddLocationPayload;
    }
  | { type: 'REMOVE'; payload: { id: string } }
  | { type: 'CLEAR_ALL' }
  | { type: 'FETCH_START'; payload: { id: string } }
  | {
      type: 'FETCH_SUCCESS';
      payload: { id: string; weather: Weather };
    }
  | { type: 'FETCH_ERROR'; payload: { id: string; error: string } };

export const savedLocationsReducer = (state: SavedLocation[], action: Action): SavedLocation[] => {
  const { type } = action;

  switch (type) {
    case 'ADD':
      return [{ ...action.payload, status: 'success' }, ...state];

    case 'REMOVE':
      return state.filter((location) => location.id !== action.payload.id);

    case 'CLEAR_ALL':
      return [];

    case 'FETCH_START':
      return state.map((location) =>
        location.id === action.payload.id
          ? { ...location, status: 'loading', error: undefined }
          : location,
      );

    case 'FETCH_SUCCESS':
      return state.map((location) =>
        location.id === action.payload.id && location.status === 'loading'
          ? {
              ...location,
              status: 'success',
              weather: action.payload.weather,
              error: undefined,
            }
          : location,
      );

    case 'FETCH_ERROR':
      return state.map((location) =>
        location.id === action.payload.id && location.status === 'loading'
          ? { ...location, status: 'error', error: action.payload.error }
          : location,
      );

    default:
      return state;
  }
};
