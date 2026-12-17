import { describe, it, expect } from 'vitest';
import { HttpError } from '@/api/HttpError';
import { getErrorMsg } from './getErrorMsg';

describe('getErrorMsg', () => {
  it('returns null for AbortError', () => {
    const error = new DOMException('aborted', 'AbortError');
    expect(getErrorMsg(error)).toBeNull();
  });

  it('returns timeout message for TimeoutError', () => {
    const error = new DOMException('timeout', 'TimeoutError');
    expect(getErrorMsg(error)).toBe('Request timed out. Please try again.');
  });

  it('returns null for other DOMException names', () => {
    const error = new DOMException('other', 'NotFoundError');
    expect(getErrorMsg(error)).toBe('Please try again.');
  });

  it('returns status message for HttpError', () => {
    const error = new HttpError(500);
    expect(getErrorMsg(error)).toBe('Server responded with an error 500. Please try again.');
  });

  it('returns network message for TypeError', () => {
    expect(getErrorMsg(new TypeError('Failed to fetch'))).toBe(
      'Network problem. Please check your connection.',
    );
  });

  it('returns generic message for unknown errors', () => {
    expect(getErrorMsg(new Error('boom'))).toBe('Please try again.');
    expect(getErrorMsg('string')).toBe('Please try again.');
    expect(getErrorMsg(null)).toBe('Please try again.');
  });
});
