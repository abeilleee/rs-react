import { formatDate } from './formatDate';

// DD.MM.YYYY, HH:MM
const DATE_TIME_RE = /\d{2}\.\d{2}\.\d{4}, \d{2}:\d{2}/u;

describe('formatDate', () => {
  it('formats a valid timestamp as ru-RU date and time', () => {
    const timestamp = Date.UTC(2024, 0, 15, 10, 30);
    const result = formatDate(timestamp);
    expect(result).toMatch(DATE_TIME_RE);
  });

  it('returns an em dash for NaN timestamp', () => {
    expect(formatDate(NaN)).toBe('—');
  });

  it('returns an em dash for an out-of-range timestamp', () => {
    expect(formatDate(8.64e15 + 1)).toBe('—');
  });

  it('formats epoch 0 without throwing', () => {
    expect(formatDate(0)).toMatch(DATE_TIME_RE);
  });
});
