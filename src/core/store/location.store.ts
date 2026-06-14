import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface Location {
  latitude:  number;
  longitude: number;
  city:      string;
  country:   string;
  isGPS:     boolean;
}

interface LocationState {
  location:     Location | null;
  savedCities:  Location[];
  setLocation:  (loc: Location) => void;
  saveCity:     (city: Location) => void;
  removeCity:   (city: string) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set, get) => ({
      location:    null,
      savedCities: [],

      setLocation:  (location) => set({ location }),
      clearLocation: () => set({ location: null }),

      saveCity: (city) =>
        set(s => ({
          savedCities: s.savedCities.find(c => c.city === city.city)
            ? s.savedCities
            : [...s.savedCities, city].slice(0, 10), // max 10 saved
        })),

      removeCity: (cityName) =>
        set(s => ({
          savedCities: s.savedCities.filter(c => c.city !== cityName),
        })),
    }),
    {
      name:    'salah-location',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);