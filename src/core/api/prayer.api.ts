/**
 * @file core/api/prayer.api.ts
 * @purpose All Aladhan API calls. Returns typed + validated data.
 *
 * Aladhan API docs: https://aladhan.com/prayer-times-api
 * Calculation Methods:
 *   0  = Shia Ithna-Ansari          1  = University of Islamic Sciences, Karachi
 *   2  = Islamic Society of North America (ISNA)
 *   3  = Muslim World League (MWL)  4  = Umm Al-Qura University, Makkah
 *   5  = Egyptian General Authority of Survey
 *   7  = Institute of Geophysics, University of Tehran
 *   8  = Gulf Region                11 = Majlis Ugama Islam Singapura, Singapore
 *   12 = Union Organization islamic de France
 *   13 = Diyanet İşleri Başkanlığı, Turkey
 *   14 = Spiritual Administration of Muslims of Russia
 *
 * Madhab (Asr calculation):
 *   0 = Shafi, Maliki, Hanbali (shadow length = 1x object)
 *   1 = Hanafi (shadow length = 2x object)
 */
import axios from 'axios';
import { apiClient, fetchValidated } from './axios.client';
import { PrayerTimesResponseSchema, type PrayerTimesResponse } from './prayer.schema';

export interface FetchPrayerParams {
  latitude:  number;
  longitude: number;
  method?:   number;  // default 3 (MWL)
  school?:   number;  // 0 = Shafi, 1 = Hanafi
  date?:     string;  // DD-MM-YYYY, defaults to today
}

export const prayerApi = {
  /**
   * Get prayer times for a specific date and location.
   * Endpoint: GET /timings/{date}?latitude=...&longitude=...&method=...
   */
  async getTimings({
    latitude, longitude, method = 3, school = 0, date,
  }: FetchPrayerParams): Promise<PrayerTimesResponse['data']> {
    const today = date ?? new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
    const result = await fetchValidated(
      `/timings/${today}`,
      PrayerTimesResponseSchema,
      { latitude, longitude, method, school }
    );
    return result.data;
  },

  /**
   * Get prayer times for an entire calendar month.
   * Endpoint: GET /calendar/{year}/{month}
   */
  async getMonthlyCalendar(
    latitude: number, longitude: number,
    year: number, month: number, method = 3
  ) {
    const { data } = await apiClient.get(`/calendar/${year}/${month}`, {
      params: { latitude, longitude, method, timezonestring: 'auto' }
    });
    return data;
  },

  /** Search cities by name → returns coordinates */
  async searchCity(city: string): Promise<{ name: string; country: string; lat: number; lng: number }[]> {
    // Aladhan uses Open Street Map Nominatim for city search
    const { data } = await axios.get(
      `https://nominatim.openstreetmap.org/search`,
      { params: { q: city, format: 'json', limit: 8, addressdetails: 1 },
        headers: { 'Accept-Language': 'en' } }
    );
    return data.map((r: any) => ({
      name:    r.address?.city || r.address?.town || r.display_name,
      country: r.address?.country ?? '',
      lat:     parseFloat(r.lat),
      lng:     parseFloat(r.lon),
    }));
  },
};