import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReactNode, useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { headingLevel } from '@/components/ui/webProps';
import { themedStyles } from '@/context/ThemeContext';

import Logo from '@/assets/svg/logo.svg';

/** Bump the version when the wording changes materially, so everyone sees it again. */
export const DISCLAIMER_STORAGE_KEY = '@caldoc_disclaimer_accepted';
const DISCLAIMER_VERSION = '1';

export const DISCLAIMER_POINTS = [
  'CalDoc is for doctors and other healthcare professionals. It is not for patients to diagnose or treat themselves.',
  'It is a decision aid. It does not replace clinical judgement, local guidelines or senior advice.',
  'Check every input and every result. Each calculator shows its formula and references on its Info tab.',
  'A score or formula is only valid for the patients it was developed in; read the notes with each result.',
];

export function DisclaimerPoints() {
  const styles = useStyles();
  return (
    <View style={styles.points}>
      {DISCLAIMER_POINTS.map(point => (
        <View key={point} style={styles.point}>
          <Text style={styles.bullet}>•</Text>
          <Text style={styles.pointText}>{point}</Text>
        </View>
      ))}
    </View>
  );
}

/**
 * Shows the disclaimer the first time the app is opened, and the app only once it has been
 * accepted. The acceptance is remembered on the device.
 */
export function DisclaimerGate({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<'loading' | 'pending' | 'accepted'>('loading');

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(DISCLAIMER_STORAGE_KEY)
      .then(stored => {
        if (!cancelled) setState(stored === DISCLAIMER_VERSION ? 'accepted' : 'pending');
      })
      .catch(() => {
        if (!cancelled) setState('pending');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // The web page's loading screen (public/index.html) stays until there is something to show.
  useEffect(() => {
    if (Platform.OS === 'web' && state !== 'loading') document.getElementById('splash')?.remove();
  }, [state]);

  if (state === 'loading') return null;
  if (state === 'accepted') return <>{children}</>;

  const accept = () => {
    setState('accepted');
    AsyncStorage.setItem(DISCLAIMER_STORAGE_KEY, DISCLAIMER_VERSION).catch(() => {
      // If it can't be saved, the disclaimer shows again next time, which is the safe side.
    });
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 }]}
    >
      <View style={styles.inner}>
        <View style={styles.brand}>
          <Logo width={40} height={40} />
          <Text style={styles.brandText}>CalDoc</Text>
        </View>
        <Text testID="disclaimer-title" style={styles.title} accessibilityRole="header" {...headingLevel(1)}>Before you start</Text>
        <DisclaimerPoints />
        <Pressable
          testID="disclaimer-accept"
          accessibilityRole="button"
          onPress={accept}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        >
          <Text style={styles.buttonText}>I understand</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.surface,
    },
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    inner: {
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
    },
    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 32,
    },
    brandText: {
      fontSize: 28,
      color: colors.text,
      fontFamily: 'DMSans_700Bold',
    },
    title: {
      fontSize: 24,
      color: colors.text,
      fontFamily: 'DMSans_700Bold',
      marginBottom: 16,
    },
    points: {
      gap: 12,
    },
    point: {
      flexDirection: 'row',
      gap: 10,
    },
    bullet: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.primary,
      fontFamily: 'DMSans_700Bold',
    },
    pointText: {
      flex: 1,
      fontSize: 16,
      lineHeight: 24,
      color: colors.textSecondary,
      fontFamily: 'DMSans_400Regular',
    },
    button: {
      marginTop: 32,
      height: 54,
      borderRadius: 8,
      backgroundColor: colors.primaryFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonPressed: {
      backgroundColor: colors.primaryFillPressed,
    },
    buttonText: {
      color: colors.onFill,
      fontSize: 16,
      fontFamily: 'DMSans_600SemiBold',
    },
  }),
);
