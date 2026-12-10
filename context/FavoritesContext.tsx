import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

interface FavoritesContextType {
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  /** Adds favourites saved elsewhere (e.g. in the user's account) to the ones on this device. */
  mergeFavorites: (ids: readonly string[]) => void;
  /** True once the favourites saved on this device have been read. */
  loaded: boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

const FAVORITES_STORAGE_KEY = '@caldoc_favorites';

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load saved favorites once, keeping anything toggled while the load was in flight.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(FAVORITES_STORAGE_KEY)
      .then(stored => {
        if (cancelled || !stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const ids = parsed.filter((id): id is string => typeof id === 'string');
          setFavorites(current => Array.from(new Set([...ids, ...current])));
        }
      })
      .catch(() => {
        // Unreadable storage just means starting with no favorites.
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Save after every change (but not before the saved list has been read, or it would be overwritten).
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites)).catch(() => {
      // Favorites stay in memory for this session if saving fails.
    });
  }, [favorites, loaded]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites(current => (current.includes(id) ? current.filter(favId => favId !== id) : [...current, id]));
  }, []);

  const mergeFavorites = useCallback((ids: readonly string[]) => {
    setFavorites(current => {
      const added = ids.filter(id => !current.includes(id));
      return added.length > 0 ? [...current, ...added] : current;
    });
  }, []);

  const value = useMemo(
    () => ({ favorites, toggleFavorite, isFavorite: (id: string) => favorites.includes(id), mergeFavorites, loaded }),
    [favorites, toggleFavorite, mergeFavorites, loaded],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
