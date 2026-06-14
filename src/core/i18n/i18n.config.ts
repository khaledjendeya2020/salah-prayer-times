import * as Updates from 'expo-updates';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { I18nManager, Platform } from 'react-native';
import ar from './locales/ar.json';
import en from './locales/en.json';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng:           'en',
  fallbackLng:   'en',
  interpolation: { escapeValue: false },
});

/** Switch language + apply RTL layout */
export async function switchLanguage(lang: 'en' | 'ar') {
  await i18n.changeLanguage(lang);
  const isRTL = lang === 'ar';
  if (I18nManager.isRTL !== isRTL) {
    I18nManager.forceRTL(isRTL);
    // RTL requires app restart to take full effect
    if (Platform.OS !== 'web') await Updates.reloadAsync();
  }
}

export default i18n;