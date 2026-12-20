import { HttpError } from '@/api/HttpError';
import { getErrorMessage } from './getErrorMessage';

describe('getErrorMessage', () => {
  it('returns null for an AbortError', () => {
    const error = new DOMException('The operation was aborted', 'AbortError');
    expect(getErrorMessage(error)).toBeNull();
  });

  it('returns a timeout message for a TimeoutError', () => {
    const error = new DOMException('The operation timed out', 'TimeoutError');
    expect(getErrorMessage(error)).toBe('Request timed out. Please try again.');
  });

  it('returns the unexpected message for a DOMException with another name', () => {
    const error = new DOMException('Something else', 'NotFoundError');
    expect(getErrorMessage(error)).toBe('An unexpected error occurred. Please try again.');
  });

  it('returns null for a 404 HttpError', () => {
    const error = new HttpError(404);
    expect(getErrorMessage(error)).toBeNull();
  });

  it('returns a server error message for a non-404 HttpError', () => {
    const error = new HttpError(500);
    expect(getErrorMessage(error)).toBe('Server responded with an error 500. Please try again.');
  });

  it('includes the status in the server error message', () => {
    const error = new HttpError(503);
    expect(getErrorMessage(error)).toBe('Server responded with an error 503. Please try again.');
  });

  it('returns a network problem message for a TypeError', () => {
    const error = new TypeError('Failed to fetch');
    expect(getErrorMessage(error)).toBe('Network problem: unable to reach the server.');
  });

  it('returns the unexpected message for an unknown error', () => {
    expect(getErrorMessage('some string')).toBe('An unexpected error occurred. Please try again.');
  });

  it('returns the unexpected message for a plain Error', () => {
    expect(getErrorMessage(new Error('boom'))).toBe(
      'An unexpected error occurred. Please try again.',
    );
  });

  it('returns the unexpected message for null', () => {
    expect(getErrorMessage(null)).toBe('An unexpected error occurred. Please try again.');
  });
});
