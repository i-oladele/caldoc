import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

interface RecentsContextType {
  /** Calculator ids, most recently opened first. */
  recents: string[];
  addRecent: (id: string) => void;
}

const RecentsContext = createContext<RecentsContextType | undefined>(undefined);

const STORAGE_KEY = '@caldoc_recent';
const MAX_RECENTS = 8;

/** The calculators opened most recently on this device, for quick access from the home screen. */
export function RecentsProvider({ children }: { children: ReactNode }) {
  const [recents, setRecents] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(stored => {
        if (cancelled || !stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const saved = parsed.filter((id): id is string => typeof id === 'string');
          // Anything opened while the load was in flight stays first.
          setRecents(current => [...new Set([...current, ...saved])].slice(0, MAX_RECENTS));
        }
      })
      .catch(() => {
        // Unreadable storage just means no recent calculators.
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(recents)).catch(() => {});
  }, [recents, loaded]);

  const addRecent = useCallback((id: string) => {
    setRecents(current => (current[0] === id ? current : [id, ...current.filter(r => r !== id)].slice(0, MAX_RECENTS)));
  }, []);

  const value = useMemo(() => ({ recents, addRecent }), [recents, addRecent]);
  return <RecentsContext.Provider value={value}>{children}</RecentsContext.Provider>;
}

export function useRecents() {
  const context = useContext(RecentsContext);
  if (context === undefined) {
    throw new Error('useRecents must be used within a RecentsProvider');
  }
  return context;
}
