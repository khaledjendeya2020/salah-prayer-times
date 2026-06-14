import { type PrayerTimings } from '@core/api/prayer.schema';

export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
const ORDERED: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

/** Parse "HH:MM" into today's Date object */
export function parseTime(t: string): Date {
  const [h, m] = t.split(':').map(Number);
  const d = new Date(); d.setHours(h, m, 0, 0); return d;
}

/** Next prayer after now — returns Fajr if all passed */
export function getNextPrayer(timings: PrayerTimings) {
  const now = new Date();
  for (const name of ORDERED)
    if (parseTime(timings[name]) > now) return { name, time: timings[name] };
  return { name: 'Fajr' as PrayerName, time: timings.Fajr };
}

/** Prayers whose time has already passed today */
export function getPastPrayers(timings: PrayerTimings): PrayerName[] {
  const now = new Date();
  return ORDERED.filter(n => parseTime(timings[n]) < now);
}

/** Seconds until "HH:MM" — adds 24h if already past */
export function secondsUntil(t: string): number {
  let diff = (parseTime(t).getTime() - Date.now()) / 1000;
  if (diff < 0) diff += 86400;
  return Math.round(diff);
}

/** Format seconds → "1h 23m" | "45m 2s" | "30s" */
export function formatCountdown(s: number): string {
  if (s <= 0) return 'Now';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${r}s`;
  return `${r}s`;
}

/** "HH:MM" → "3:47 PM" */
export function to12Hour(t: string): string {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

/** Today as "DD-MM-YYYY" for Aladhan API */
export function getDateKey(d = new Date()): string {
  return d.toLocaleDateString('en-GB').replace(/\//g, '-');
}