import { HttpError } from '@/api/HttpError';

export const getErrorMsg = (error: unknown): string | null => {
  if (error instanceof DOMException) {
    if (error.name === 'AbortError') {
      return null;
    } else if (error.name === 'TimeoutError') {
      return 'Request timed out. Please try again.';
    }
  }

  if (error instanceof HttpError) {
    return `Server responded with an error ${error.status}. Please try again.`;
  }

  if (error instanceof TypeError) {
    return 'Network problem. Please check your connection.';
  }

  return 'Please try again.';
};
