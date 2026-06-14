import { useTheme } from '@core/theme/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

const TABS = [
  { name: 'index',    label: 'Prayer',   icon: 'moon'     },
  { name: 'qibla',    label: 'Qibla',    icon: 'compass'  },
  { name: 'location', label: 'Location', icon: 'location' },
  { name: 'settings', label: 'Settings', icon: 'settings' },
] as const;

export default function TabLayout() {
  const { colors } = useTheme();
  return (
    <Tabs screenOptions={{
      headerShown:             false,
      tabBarActiveTintColor:   colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarStyle: {
        backgroundColor: colors.surface,
        borderTopColor:  colors.border,
        borderTopWidth:  1,
height:        Platform.OS === 'ios' ? 100 : 100,
paddingBottom: Platform.OS === 'ios' ? 52 : 52,
        paddingTop:0,
      },
      tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
    }}>
      {TABS.map(({ name, label, icon }) => (
        <Tabs.Screen key={name} name={name} options={{
          title: label,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={(focused ? icon : `${icon}-outline`) as any}
              size={22} color={color}
            />
          ),
        }} />
      ))}
    </Tabs>
  );
}