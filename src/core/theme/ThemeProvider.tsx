import { useSettingsStore } from '@core/store/settings.store';
import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { DarkColors, LightColors, type AppColors } from './colors';

interface ThemeCtx { colors: AppColors; isDark: boolean }

const Ctx = createContext<ThemeCtx>({ colors: DarkColors, isDark: true });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useSettingsStore();
  const sys        = useColorScheme();

  const value = useMemo(() => {
    const dark =
      theme === 'dark'   ? true          :
      theme === 'light'  ? false         :
      sys === 'dark';   // "system"
    return { colors: dark ? DarkColors : LightColors, isDark: dark };
  }, [theme, sys]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Access colors and isDark anywhere in the component tree */
export const useTheme = () => useContext(Ctx);