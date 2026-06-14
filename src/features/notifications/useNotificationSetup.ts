import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

let expoNotifications: typeof import('expo-notifications') | null = null;
try {
  expoNotifications = require('expo-notifications');
} catch {}

export function useNotificationSetup() {
  const responseListener = useRef<{ remove: () => void } | null>(null);
  const notifListener = useRef<{ remove: () => void } | null>(null);

  useEffect(() => {
    const Notifications = expoNotifications;
    if (!Notifications) return;

    try {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
    } catch {}

    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('prayer-times', {
        name: 'Prayer Times',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#C9A84C',
      }).catch(() => {});
    }

    try {
      notifListener.current = Notifications.addNotificationReceivedListener(notification => {
        if (__DEV__) console.log('[Notification] received:', notification.request.content.data);
      });

      responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
        if (__DEV__) console.log('[Notification] tapped:', response.notification.request.content.data);
      });
    } catch {}

    return () => {
      notifListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);
}
