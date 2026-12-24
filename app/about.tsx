import Head from 'expo-router/head';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { headingLevel } from '@/components/ui/webProps';
import { type ThemeChoice, themedStyles, useTheme } from '@/context/ThemeContext';
import { ChoiceGroup } from '@/components/ui';

import { CALCULATIONS } from '@/data/calculations';
import { DisclaimerPoints } from '@/components/Disclaimer';
import { ACCOUNTS } from '@/constants/features';

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: 'Same as device' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function AboutScreen() {
  const styles = useStyles();
  const { choice, setChoice } = useTheme();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Head>
        <title>About | CalDoc</title>
      </Head>
      <View style={styles.inner}>
        <Text style={styles.title} accessibilityRole="header" {...headingLevel(1)}>About CalDoc</Text>
        <Text style={styles.body}>
          {CALCULATIONS.length} clinical calculators. Each one checks its inputs, shows its result with a short
          interpretation, and lists its formula and references on its Info tab.
        </Text>

        <Text style={styles.heading} accessibilityRole="header" {...headingLevel(2)}>Using CalDoc safely</Text>
        <DisclaimerPoints />

        <View style={styles.appearance}>
          <ChoiceGroup label="Appearance" options={THEMES} value={choice} onChange={setChoice} testID="theme" />
        </View>

        <Text style={styles.heading} accessibilityRole="header" {...headingLevel(2)}>Your data</Text>
        <Text style={styles.body}>
          Values you enter into calculators stay on this device and are never sent anywhere. On this device CalDoc saves
          your favourite calculators, the ones you used recently, the units you prefer, light or dark appearance, and
          that you have read this notice. The web app also keeps a copy of itself so it opens without a connection.
        </Text>
        <Text style={[styles.body, styles.paragraph]}>
          Feedback you choose to send contains what you write, your star rating, the calculator it is about, and whether
          you use the web, iOS or Android app. It is not linked to you: no name, email or internet address is stored. Your
          internet address is checked briefly to limit spam. Please do not include anything that could identify a patient.
        </Text>
        {ACCOUNTS ? (
          <Text style={[styles.body, styles.paragraph]}>
            Accounts are optional. An account stores your name, email, role and specialty, and your favourites and preferred
            units so they follow you between devices. You can delete it at any time from the Account page.
          </Text>
        ) : (
          <Text style={[styles.body, styles.paragraph]}>
            There are no accounts, adverts or tracking. Clearing your browser’s site data or the app’s data removes
            everything CalDoc has saved on this device.
          </Text>
        )}

        <Text style={styles.heading} accessibilityRole="header" {...headingLevel(2)}>About this project</Text>
        <Text testID="about-project" style={styles.body}>
          CalDoc is a portfolio project, not a certified medical device. The formulas are tested against worked examples
          from the published sources, but have not been independently reviewed by clinicians. Check any result before
          relying on it.
        </Text>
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
      paddingHorizontal: 20,
      paddingVertical: 24,
    },
    inner: {
      width: '100%',
      maxWidth: 760,
      alignSelf: 'center',
    },
    title: {
      fontSize: 26,
      color: colors.text,
      fontFamily: 'DMSans_700Bold',
      marginBottom: 12,
    },
    heading: {
      fontSize: 18,
      color: colors.text,
      fontFamily: 'DMSans_600SemiBold',
      marginTop: 28,
      marginBottom: 12,
    },
    appearance: {
      marginTop: 28,
    },
    paragraph: {
      marginTop: 12,
    },
    body: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.textSecondary,
      fontFamily: 'DMSans_400Regular',
    },
  }),
);
