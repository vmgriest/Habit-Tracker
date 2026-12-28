import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { toDayKey } from './habits';

/** Today's day key, kept correct past midnight and when the app is reopened. */
export function useToday(): string {
  const [today, setToday] = useState(() => toDayKey(new Date()));

  useEffect(() => {
    const refresh = () => setToday(toDayKey(new Date()));
    const timer = setInterval(refresh, 30_000);
    const subscription = AppState.addEventListener('change', refresh);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return today;
}
