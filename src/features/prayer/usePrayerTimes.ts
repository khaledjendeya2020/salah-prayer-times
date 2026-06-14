/**
 * @file features/prayer/usePrayerTimes.ts
 * @purpose Central hook for prayer times with:
 *  - Automatic caching (stale after 1 hour, background refresh)
 *  - Falls back to last cached data when offline
 *  - Re-fetches at midnight automatically
 */
import { prayerApi } from '@core/api/prayer.api';
import { useLocationStore } from '@core/store/location.store';
import { useSettingsStore } from '@core/store/settings.store';
import { getDateKey } from '@shared/utils/date.utils';
import { useQuery } from '@tanstack/react-query';

export const PRAYER_QUERY_KEY = (lat: number, lng: number, date: string) =>
  ['prayerTimes', lat, lng, date] as const;

export function usePrayerTimes(dateOverride?: string) {
  const { location }        = useLocationStore();
  const { method, madhab }   = useSettingsStore();
  const today               = dateOverride ?? getDateKey();

  return useQuery({
    queryKey: PRAYER_QUERY_KEY(
      location?.latitude ?? 0,
      location?.longitude ?? 0,
      today
    ),
    queryFn: async () => {
      if (!location) throw new Error('No location set');
      try {
        return await prayerApi.getTimings({
          latitude:  location.latitude,
          longitude: location.longitude,
          method,
          school:    madhab,
          date:      today,
        });
      } catch (err) {
        console.error('[PrayerTimes] Fetch failed:', err);
        throw err;
      }
    },
    enabled:           !!location,
    staleTime:         60 * 60 * 1000,
    gcTime:            7 * 24 * 60 * 60 * 1000,
    retry:             2,
    networkMode:       'offlineFirst',
    refetchOnMount:    'always',
    refetchInterval:   getMsUntilMidnight,
  });
}

/** Returns milliseconds until midnight (triggers day refresh) */
function getMsUntilMidnight(): number | false {
  const now  = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() - now.getTime();
}