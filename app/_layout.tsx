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
import { StyleSheet, Text, View } from 'react-native';

import Logo from '@/assets/svg/logo.svg';
import { DisclaimerGate } from '@/components/Disclaimer';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { UnitPreferencesProvider } from '@/context/UnitPreferencesContext';

// Opening a calculator link directly still puts the home tabs underneath, so Back works.
export const unstable_settings = {
  initialRouteName: '(tabs)',
};

// Keep the splash screen visible while the fonts load.
SplashScreen.preventAutoHideAsync();

function HeaderBrand() {
  return (
    <View style={styles.brand}>
      <Logo width={26} height={26} />
      <Text style={styles.brandText}>Caldoc</Text>
    </View>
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

  const headerOptions = {
    headerShown: true,
    headerTitle: () => <HeaderBrand />,
    headerBackButtonDisplayMode: 'minimal' as const,
    headerTintColor: '#3D50B5',
    headerShadowVisible: false,
    headerStyle: { backgroundColor: '#FFFFFF' },
  };

  return (
    <FavoritesProvider>
      <UnitPreferencesProvider>
        <StatusBar style="dark" />
        <DisclaimerGate>
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              contentStyle: { backgroundColor: '#FFFFFF' },
            }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="calculator/[id]" options={headerOptions} />
            <Stack.Screen name="about" options={{ ...headerOptions, title: 'About' }} />
          </Stack>
        </DisclaimerGate>
      </UnitPreferencesProvider>
    </FavoritesProvider>
  );
}

const styles = StyleSheet.create({
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandText: {
    fontSize: 18,
    color: '#111111',
    fontFamily: 'DMSans_600SemiBold',
  },
});
