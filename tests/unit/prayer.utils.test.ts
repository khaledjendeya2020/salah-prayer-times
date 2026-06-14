import { formatCountdown, getNextPrayer } from '@features/prayer/prayer.utils';

const mockTimings = {
  Fajr: '05:12', Sunrise: '06:41', Dhuhr: '12:34',
  Asr: '15:47', Sunset: '18:28', Maghrib: '18:30',
  Isha: '20:05', Imsak: '05:02', Midnight: '00:00',
};

describe('prayer.utils', () => {
  describe('getNextPrayer', () => {
    it('returns Asr when current time is 14:00', () => {
      jest.useFakeTimers().setSystemTime(new Date('2024-01-01T14:00:00'));
      const next = getNextPrayer(mockTimings);
      expect(next?.name).toBe('Asr');
      expect(next?.time).toBe('15:47');
    });

    it('returns Fajr (next day) when all prayers have passed', () => {
      jest.useFakeTimers().setSystemTime(new Date('2024-01-01T22:00:00'));
      const next = getNextPrayer(mockTimings);
      expect(next?.name).toBe('Fajr');
    });
  });

  describe('formatCountdown', () => {
    it('formats hours and minutes correctly', () => {
      expect(formatCountdown(5400)).toBe('1h 30m');
      expect(formatCountdown(3599)).toBe('59m 59s');
      expect(formatCountdown(45)).toBe('45s');
    });
  });
});