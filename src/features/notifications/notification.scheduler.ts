/**
 * @file features/notifications/notification.scheduler.ts
 * @purpose Schedules local notifications for all 5 prayers.
 *
 * Strategy:
 *   - Schedules 7 days of notifications at once (avoids daily re-scheduling)
 *   - Cancels and reschedules when user changes settings
 *   - Uses exact prayer times with user-configured offset
 *   - Handles timezone automatically via JS Date
 */
import { type PrayerTimings } from '@core/api/prayer.schema';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

const PRAYER_NAMES: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

const PRAYER_ICONS: Record<PrayerName, string> = {
  Fajr:    '🌙', Dhuhr:   '☀️', Asr:     '🌤',
  Maghrib: '🌅', Isha:    '🌃',
};

/** Request notification permissions */
export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('prayer-times', {
      name:        'Prayer Times',
      importance:  Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor:  '#C9A84C',
      sound:       'azan', // requires azan.wav in android/app/src/main/res/raw/
    });
  }
  const { status, canAskAgain } = await Notifications.getPermissionsAsync();
  if (status !== 'granted' && canAskAgain) {
    const { status: newStatus } = await Notifications.requestPermissionsAsync();
    return newStatus === 'granted';
  }
  return status === 'granted';
}

interface ScheduleOptions {
  timings:            PrayerTimings;
  enabledPrayers:     Record<string, boolean>;
  offsetMinutes:      number;
  daysAhead?:         number;
}

/**
 * Schedule prayer notifications for the next N days.
 * Always cancels existing notifications first to avoid duplicates.
 */
export async function schedulePrayerNotifications({
  timings, enabledPrayers, offsetMinutes, daysAhead = 7,
}: ScheduleOptions): Promise<void> {
  // Cancel all existing prayer notifications
  await Notifications.cancelAllScheduledNotificationsAsync();

  const scheduled: string[] = [];

  for (let day = 0; day < daysAhead; day++) {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + day);
    targetDate.setSeconds(0, 0);

    for (const prayer of PRAYER_NAMES) {
      const key = prayer.toLowerCase() as keyof typeof enabledPrayers;
      if (!enabledPrayers[key]) continue;

      const [hours, minutes] = timings[prayer].split(':').map(Number);
      const triggerDate = new Date(targetDate);
      triggerDate.setHours(hours, minutes - offsetMinutes, 0, 0);

      // Skip past notifications
      if (triggerDate <= new Date()) continue;

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: `${PRAYER_ICONS[prayer]} ${prayer} Prayer`,
          body:  offsetMinutes > 0
            ? `${prayer} prayer in ${offsetMinutes} minutes`
            : `It's time for ${prayer} prayer`,
          data:  { prayer, date: targetDate.toISOString() },
          sound: true,
        },
        trigger: { date: triggerDate, channelId: 'prayer-times' },
      });
      scheduled.push(id);
    }
  }
  console.log(`[Notifications] Scheduled ${scheduled.length} prayer alerts`);
}