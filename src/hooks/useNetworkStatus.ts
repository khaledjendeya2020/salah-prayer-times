import NetInfo from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

export function useNetworkStatus() {
  const [isConnected, set] = useState(true);
  useEffect(() => {
    return NetInfo.addEventListener(s => {
      const ok = !!(s.isConnected && s.isInternetReachable !== false);
      set(ok);
      onlineManager.setOnline(ok);
    });
  }, []);
  return { isConnected };
}