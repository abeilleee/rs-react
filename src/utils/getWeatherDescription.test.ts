import { describe, it, expect } from 'vitest';
import { getWeatherDescription, WEATHER_CODES } from './getWeatherDescription';

describe('getWeatherDescription', () => {
  describe('known codes', () => {
    it('returns "Clear sky" for code 0', () => {
      expect(getWeatherDescription(0)).toBe('Clear sky');
    });

    it('returns "Mainly clear" for code 1', () => {
      expect(getWeatherDescription(1)).toBe('Mainly clear');
    });

    it('returns "Partly cloudy" for code 2', () => {
      expect(getWeatherDescription(2)).toBe('Partly cloudy');
    });

    it('returns "Overcast" for code 3', () => {
      expect(getWeatherDescription(3)).toBe('Overcast');
    });

    it('returns "Fog" for code 45', () => {
      expect(getWeatherDescription(45)).toBe('Fog');
    });

    it('returns "Slight rain" for code 61', () => {
      expect(getWeatherDescription(61)).toBe('Slight rain');
    });

    it('returns "Heavy rain" for code 65', () => {
      expect(getWeatherDescription(65)).toBe('Heavy rain');
    });

    it('returns "Thunderstorm" for code 95', () => {
      expect(getWeatherDescription(95)).toBe('Thunderstorm');
    });

    it('returns "Thunderstorm with heavy hail" for code 99', () => {
      expect(getWeatherDescription(99)).toBe('Thunderstorm with heavy hail');
    });
  });

  describe('full mapping', () => {
    it('maps every documented WMO code to a non-empty description', () => {
      const documentedCodes = [
        0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85,
        86, 95, 96, 97, 99,
      ];

      for (const code of documentedCodes) {
        expect(getWeatherDescription(code)).not.toBe('');
      }
    });

    it('returns the exact description for each documented code', () => {
      for (const [code, description] of Object.entries(WEATHER_CODES)) {
        expect(getWeatherDescription(Number(code))).toBe(description);
      }
    });
  });

  describe('unknown codes', () => {
    it('returns an empty string for an unknown code', () => {
      expect(getWeatherDescription(1234)).toBe('');
    });

    it('returns an empty string for a negative code', () => {
      expect(getWeatherDescription(-1)).toBe('');
    });

    it('returns an empty string for a code between documented ones', () => {
      expect(getWeatherDescription(4)).toBe('');
    });

    it('returns an empty string for a code just above the documented range', () => {
      expect(getWeatherDescription(100)).toBe('');
    });

    it('returns an empty string for NaN', () => {
      expect(getWeatherDescription(Number.NaN)).toBe('');
    });

    it('returns an empty string for Infinity', () => {
      expect(getWeatherDescription(Number.POSITIVE_INFINITY)).toBe('');
    });
  });
});
