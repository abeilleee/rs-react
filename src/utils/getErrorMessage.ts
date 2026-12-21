import { HttpError } from '@/api/HttpError';
import { HTTP_STATUS } from '@/constants';

/**
 * Returns a user-friendly error message, or null if the error is an AbortError (a cancelled request)
 *
 * @param error - unknown
 * @returns string | null
 */

export const getErrorMessage = (error: unknown): string | null => {
  if (error instanceof DOMException) {
    if (error.name === 'AbortError') {
      return null;
    } else if (error.name === 'TimeoutError') {
      return 'Request timed out. Please try again.';
    }
  }

  if (error instanceof HttpError) {
    if (error.status === HTTP_STATUS.NOT_FOUND) {
      return null;
    }

    return `Server responded with an error ${error.status}. Please try again.`;
  }

  if (error instanceof TypeError) {
    return 'Network problem: unable to reach the server.';
  }

  return 'An unexpected error occurred. Please try again.';
};
