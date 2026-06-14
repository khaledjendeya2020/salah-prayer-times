/**
 * @file core/api/prayer.schema.ts
 * @purpose Zod schemas validate Aladhan API responses at runtime.
 * If the API changes, we get a TypeScript error instead of a crash.
 */
import { z } from 'zod';

export const TimingsSchema = z.object({
  Fajr:    z.string(),
  Sunrise: z.string(),
  Dhuhr:   z.string(),
  Asr:     z.string(),
  Sunset:  z.string(),
  Maghrib: z.string(),
  Isha:    z.string(),
  Imsak:   z.string(),
  Midnight: z.string(),
});

export const DateSchema = z.object({
  readable:  z.string(),
  timestamp: z.string(),
  hijri: z.object({
    date:       z.string(),
    format:     z.string(),
    day:        z.string(),
    weekday:    z.object({ en: z.string(), ar: z.string() }),
    month:      z.object({ number: z.number(), en: z.string(), ar: z.string() }),
    year:       z.string(),
  }),
  gregorian: z.object({
    date:       z.string(),
    format:     z.string(),
    day:        z.string(),
    weekday:    z.object({ en: z.string() }),
    month:      z.object({ number: z.number(), en: z.string() }),
    year:       z.string(),
  }),
});

export const PrayerTimesResponseSchema = z.object({
  code:   z.number(),
  status: z.string(),
  data:   z.object({
    timings: TimingsSchema,
    date:    DateSchema,
    meta:    z.object({
      latitude:  z.number(),
      longitude: z.number(),
      timezone:  z.string(),
      method: z.object({
        id:   z.number(),
        name: z.string(),
      }),
    }),
  }),
});

export type PrayerTimings       = z.infer<typeof TimingsSchema>;
export type PrayerTimesResponse  = z.infer<typeof PrayerTimesResponseSchema>;