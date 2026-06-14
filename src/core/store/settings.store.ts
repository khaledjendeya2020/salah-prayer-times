/**
 * @file core/store/settings.store.ts
 * @purpose User preferences: theme, language, calculation method, madhab.
 * Using AsyncStorage (compatible with Expo Go).
 * Switch to MMKV later when using development build.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface SettingsState {
  theme:    'light' | 'dark' | 'system';
  language: 'en' | 'ar';
  method:   number;
  madhab:   0 | 1;
  notificationsEnabled: boolean;
  notificationOffset:   number;
  prayerNotifications: {
    fajr: boolean; dhuhr: boolean; asr: boolean;
    maghrib: boolean; isha: boolean;
  };
  setTheme:              (theme: SettingsState['theme']) => void;
  setLanguage:           (lang: SettingsState['language']) => void;
  setMethod:             (method: number) => void;
  setMadhab:             (madhab: 0 | 1) => void;
  toggleNotifications:   () => void;
  setNotificationOffset: (minutes: number) => void;
  togglePrayerNotif:     (prayer: keyof SettingsState['prayerNotifications']) => void;
  _hasHydrated?: boolean;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      _hasHydrated: false,
      theme:    'system',
      language: 'en',
      method:   3,
      madhab:   0,
      notificationsEnabled: true,
      notificationOffset:   0,
      prayerNotifications: {
        fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true,
      },
      setTheme:              (theme)    => set({ theme }),
      setLanguage:           (language) => set({ language }),
      setMethod:             (method)   => set({ method }),
      setMadhab:             (madhab)   => set({ madhab }),
      toggleNotifications:   ()         => set(s => ({ notificationsEnabled: !s.notificationsEnabled })),
      setNotificationOffset: (minutes)  => set({ notificationOffset: minutes }),
      togglePrayerNotif: (prayer) =>
        set(s => ({
          prayerNotifications: {
            ...s.prayerNotifications,
            [prayer]: !s.prayerNotifications[prayer],
          },
        })),
    }),
    {
      name:    'salah-settings',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => () => {
        useSettingsStore.setState({ _hasHydrated: true });
      },
    }
  )
);