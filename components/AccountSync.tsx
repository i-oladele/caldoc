import { useEffect, useRef, useState } from 'react';

import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useUnitPreferences } from '@/context/UnitPreferencesContext';
import { backend } from '@/services/backend';

const SAVE_DELAY_MS = 400;

/**
 * Keeps a signed-in user's favourites and unit choices in step with their account:
 * - on sign-in, favourites saved to the account are added to this device's, and the account's
 *   unit choices are applied;
 * - after that, every change is saved to the account.
 * Signing out leaves this device's copy in place.
 */
export function AccountSync() {
  const { user } = useAuth();
  const { favorites, mergeFavorites, loaded: favoritesLoaded } = useFavorites();
  const { preferredUnits, mergePreferredUnits } = useUnitPreferences();
  // The user whose saved data has been merged in; nothing is saved before that, so an account's
  // data is never overwritten by a device that has not read it yet.
  const syncedUser = useRef<string | null>(null);
  // Bumped after a merge so this device's data is saved even when the merge changed nothing here.
  const [mergedAt, setMergedAt] = useState(0);

  useEffect(() => {
    if (!user) {
      syncedUser.current = null;
      return;
    }
    if (!favoritesLoaded || syncedUser.current === user.id) return;
    let cancelled = false;
    backend
      .loadUserData()
      .then(saved => {
        if (cancelled) return;
        if (saved) {
          mergeFavorites(saved.favorites);
          mergePreferredUnits(saved.preferredUnits);
        }
        syncedUser.current = user.id;
        setMergedAt(Date.now());
      })
      .catch(() => {
        // Try again next time the user or favourites change.
      });
    return () => {
      cancelled = true;
    };
  }, [user, favoritesLoaded, mergeFavorites, mergePreferredUnits]);

  useEffect(() => {
    if (!user || syncedUser.current !== user.id) return;
    const timer = setTimeout(() => {
      backend.saveUserData({ favorites, preferredUnits }).catch(() => {
        // Kept on this device; saved with the next change.
      });
    }, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [user, favorites, preferredUnits, mergedAt]);

  return null;
}
