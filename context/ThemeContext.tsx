import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';

import { type Colors, dark, light } from '@/constants/colors';

/** What the user chose on the About page; 'system' follows the device. */
export type ThemeChoice = 'system' | 'light' | 'dark';

/** Also read by the script in public/index.html, so the first paint has the right colours. */
export const THEME_STORAGE_KEY = '@caldoc_theme';

const isThemeChoice = (value: unknown): value is ThemeChoice => value === 'system' || value === 'light' || value === 'dark';

interface ThemeContextType {
  colors: Colors;
  isDark: boolean;
  choice: ThemeChoice;
  setChoice: (choice: ThemeChoice) => void;
}

const ThemeContext = createContext<ThemeContextType>({ colors: light, isDark: false, choice: 'system', setChoice: () => {} });

/** Gives native parts (keyboards, date pickers) and the browser (date fields, scrollbars) the same theme. */
function applyToPlatform(choice: ThemeChoice, isDark: boolean) {
  if (Platform.OS === 'web') {
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    // public/index.html sets these for the first paint; the choice may have changed since.
    document.documentElement.className = isDark ? 'dark' : '';
    document.documentElement.style.backgroundColor = (isDark ? dark : light).surface;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', (isDark ? dark : light).surface);
  } else {
    Appearance.setColorScheme(choice === 'system' ? 'unspecified' : choice);
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const device = useColorScheme();
  const [choice, setChoiceState] = useState<ThemeChoice | null>(null);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .catch(() => null)
      .then(stored => {
        if (!cancelled) setChoiceState(current => current ?? (isThemeChoice(stored) ? stored : 'system'));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setChoice = useCallback((next: ThemeChoice) => {
    setChoiceState(next);
    AsyncStorage.setItem(THEME_STORAGE_KEY, next).catch(() => {
      // The choice still applies for this session if saving fails.
    });
  }, []);

  const isDark = (choice === null || choice === 'system' ? device : choice) === 'dark';

  useEffect(() => {
    if (choice) applyToPlatform(choice, isDark);
  }, [choice, isDark]);

  const value = useMemo(
    () => ({ colors: isDark ? dark : light, isDark, choice: choice ?? 'system', setChoice }),
    [isDark, choice, setChoice],
  );

  // Wait for the saved choice (a single quick storage read) rather than flash the wrong colours.
  if (choice === null) return null;
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

export const useColors = () => useContext(ThemeContext).colors;

/**
 * Styles that follow the theme: `const useStyles = themedStyles(colors => StyleSheet.create({...}))`,
 * then `const styles = useStyles()` in the component. Each theme's styles are made once.
 */
export function themedStyles<T>(make: (colors: Colors) => T): () => T {
  const made = new Map<Colors, T>();
  return function useThemedStyles() {
    const colors = useColors();
    let styles = made.get(colors);
    if (!styles) {
      styles = make(colors);
      made.set(colors, styles);
    }
    return styles;
  };
}
