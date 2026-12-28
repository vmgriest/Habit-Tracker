import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

export type LoadStatus = 'loading' | 'ready' | 'loadFailed';

/** State that is loaded from, and saved to, the phone. `parse` must be a stable function. */
export function usePersisted<T>(key: string, initial: T, parse: (raw: string | null) => T) {
  const [value, setValue] = useState<T>(initial);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [saveFailed, setSaveFailed] = useState(false);
  const lastSaved = useRef<T>(initial);
  const pendingSave = useRef<Promise<void>>(Promise.resolve());

  const load = useCallback(() => {
    AsyncStorage.getItem(key)
      .then((raw) => {
        const loaded = parse(raw);
        lastSaved.current = loaded;
        setValue(loaded);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        console.warn(`Could not load ${key}`, error);
        setStatus('loadFailed');
      });
  }, [key, parse]);

  useEffect(() => {
    load();
  }, [load]);

  // Only save after a successful load, so a failed read never wipes saved data.
  useEffect(() => {
    if (status !== 'ready' || lastSaved.current === value) return;
    lastSaved.current = value;
    // Queue writes so quick changes are saved in order.
    pendingSave.current = pendingSave.current.then(async () => {
      try {
        await AsyncStorage.setItem(key, JSON.stringify(value));
        setSaveFailed(false);
      } catch (error) {
        console.warn(`Could not save ${key}`, error);
        setSaveFailed(true);
      }
    });
  }, [key, value, status]);

  const reload = () => {
    setStatus('loading');
    load();
  };

  return { value, setValue, status, saveFailed, reload };
}
