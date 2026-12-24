// Each weight from its own file, so the other fourteen are not published with the app.
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AccountSync } from '@/components/AccountSync';
import { DisclaimerGate } from '@/components/Disclaimer';
import { AppShell } from '@/components/shell/AppShell';
import { AuthProvider } from '@/context/AuthContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { NewSearchProvider } from '@/context/NewSearchContext';
import { RecentsProvider } from '@/context/RecentsContext';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { UnitPreferencesProvider } from '@/context/UnitPreferencesContext';

// Opening a link directly (e.g. to a calculator) still puts the home screen underneath, so Back works.
export const unstable_settings = {
  initialRouteName: 'index',
};

// Keep the splash screen visible while the fonts load.
SplashScreen.preventAutoHideAsync();

function Screens() {
  const { colors, isDark } = useTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <DisclaimerGate>
        <AppShell>
          {/* The sidebar replaces the navigation header on every screen. */}
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              contentStyle: { backgroundColor: colors.surface },
            }}
          />
        </AppShell>
      </DisclaimerGate>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <FavoritesProvider>
          <UnitPreferencesProvider>
            <RecentsProvider>
              <NewSearchProvider>
                <AccountSync />
                <Screens />
              </NewSearchProvider>
            </RecentsProvider>
          </UnitPreferencesProvider>
        </FavoritesProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
