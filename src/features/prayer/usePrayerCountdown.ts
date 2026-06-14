import { useEffect, useRef, useState } from 'react';
import { formatCountdown, secondsUntil } from './prayer.utils';

export function usePrayerCountdown(timeStr?: string) {
  const [countdown, setCountdown] = useState('');
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!timeStr) return;
    const tick = () => setCountdown(formatCountdown(secondsUntil(timeStr)));
    tick(); // immediate first call — no delay on mount
    timer.current = setInterval(tick, 1000);
    return () => clearInterval(timer.current);
  }, [timeStr]);

  return { countdown };
}