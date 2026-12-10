import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/** Preferred unit per set of units, keyed by unitSetKey (e.g. 'mg/dL|umol/L' -> 'umol/L'). */
type UnitPreferences = Readonly<Record<string, string>>;

interface UnitPreferencesContextType {
  preferredUnits: UnitPreferences;
  setPreferredUnit: (unitSet: string, unit: string) => void;
  /** Applies unit choices saved elsewhere (e.g. in the user's account); they win over this device's. */
  mergePreferredUnits: (units: Readonly<Record<string, string>>) => void;
}

const UnitPreferencesContext = createContext<UnitPreferencesContextType | undefined>(undefined);

const STORAGE_KEY = '@caldoc_unit_preferences';

/**
 * Remembers the unit last chosen for each kind of lab value, so someone whose lab reports
 * creatinine in µmol/L picks it once rather than in every calculator, every time.
 */
export function UnitPreferencesProvider({ children }: { children: ReactNode }) {
  const [preferredUnits, setPreferredUnits] = useState<UnitPreferences>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then(stored => {
        if (cancelled || !stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const saved = Object.fromEntries(
            Object.entries(parsed).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
          );
          // Anything chosen while the load was in flight wins.
          setPreferredUnits(current => ({ ...saved, ...current }));
        }
      })
      .catch(() => {
        // Unreadable storage just means starting with the default units.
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
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(preferredUnits)).catch(() => {
      // The choice still applies for this session if saving fails.
    });
  }, [preferredUnits, loaded]);

  const setPreferredUnit = useCallback((unitSet: string, unit: string) => {
    setPreferredUnits(current => (current[unitSet] === unit ? current : { ...current, [unitSet]: unit }));
  }, []);

  const mergePreferredUnits = useCallback((units: Readonly<Record<string, string>>) => {
    setPreferredUnits(current =>
      Object.entries(units).every(([set, unit]) => current[set] === unit) ? current : { ...current, ...units },
    );
  }, []);

  const value = useMemo(
    () => ({ preferredUnits, setPreferredUnit, mergePreferredUnits }),
    [preferredUnits, setPreferredUnit, mergePreferredUnits],
  );

  // A calculator opened straight from a link sets its units when it first renders, so wait for the
  // saved choices (a single quick storage read) rather than open it in the wrong units.
  if (!loaded) return null;

  return <UnitPreferencesContext.Provider value={value}>{children}</UnitPreferencesContext.Provider>;
}

export function useUnitPreferences() {
  const context = useContext(UnitPreferencesContext);
  if (context === undefined) {
    throw new Error('useUnitPreferences must be used within a UnitPreferencesProvider');
  }
  return context;
}
