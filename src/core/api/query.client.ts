/**
 * @file core/api/query.client.ts
 * @purpose TanStack Query client configured for offline-first behavior.
 *
 * Strategy:
 *   1. App opens → load cached data from AsyncStorage immediately
 *   2. If online → refresh in background (stale-while-revalidate)
 *   3. If offline → serve cached data, show offline indicator
 *   4. Prayer times cached for 7 days — always works offline
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data considered fresh for 1 hour
      staleTime:   60 * 60 * 1000,
      // Keep in memory for 7 days
      gcTime:      7 * 24 * 60 * 60 * 1000,
      // Use cached data when offline, background refetch when online
      networkMode: 'offlineFirst',
      retry:       2,
      retryDelay:  (n) => Math.min(1000 * 2 ** n, 30_000),
    },
    mutations: {
      networkMode: 'offlineFirst',
    },
  },
});

// Persists the entire query cache to AsyncStorage
export const persister = createAsyncStoragePersister({
  storage:      AsyncStorage,
  key:          'SALAH_QUERY_CACHE',
  throttleTime: 1000, // max 1 write/second
});