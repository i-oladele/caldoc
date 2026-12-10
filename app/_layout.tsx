import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
  useFonts,
} from '@expo-google-fonts/dm-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AccountSync } from '@/components/AccountSync';
import { DisclaimerGate } from '@/components/Disclaimer';
import { AppShell } from '@/components/shell/AppShell';
import { colors } from '@/constants/colors';
import { AuthProvider } from '@/context/AuthContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { NewSearchProvider } from '@/context/NewSearchContext';
import { RecentsProvider } from '@/context/RecentsContext';
import { UnitPreferencesProvider } from '@/context/UnitPreferencesContext';

// Opening a link directly (e.g. to a calculator) still puts the home screen underneath, so Back works.
export const unstable_settings = {
  initialRouteName: 'index',
};

// Keep the splash screen visible while the fonts load.
SplashScreen.preventAutoHideAsync();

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
    <AuthProvider>
      <FavoritesProvider>
        <UnitPreferencesProvider>
          <RecentsProvider>
            <NewSearchProvider>
              <AccountSync />
              <StatusBar style="dark" />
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
            </NewSearchProvider>
          </RecentsProvider>
        </UnitPreferencesProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}
