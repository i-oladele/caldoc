import Head from 'expo-router/head';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CALCULATIONS } from '@/data/calculations';
import { DisclaimerPoints } from '@/components/Disclaimer';
import { ACCOUNTS_AND_FEEDBACK } from '@/constants/features';

export default function AboutScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Head>
        <title>About | CalDoc</title>
      </Head>
      <View style={styles.inner}>
        <Text style={styles.title} accessibilityRole="header">About CalDoc</Text>
        <Text style={styles.body}>
          {CALCULATIONS.length} clinical calculators. Each one checks its inputs, shows its result with a short
          interpretation, and lists its formula and references on its Info tab.
        </Text>

        <Text style={styles.heading} accessibilityRole="header">Using CalDoc safely</Text>
        <DisclaimerPoints />

        <Text style={styles.heading} accessibilityRole="header">Your data</Text>
        <Text style={styles.body}>
          Values you enter into calculators stay on this device and are never sent anywhere. On this device CalDoc saves
          your favourite calculators, the ones you used recently, the units you prefer, and that you have read this notice.
        </Text>
        {ACCOUNTS_AND_FEEDBACK ? (
          <>
            <Text style={[styles.body, styles.paragraph]}>
              Accounts are optional. An account stores your name, email, role and specialty, and your favourites and preferred
              units so they follow you between devices. You can delete it at any time from the Account page.
            </Text>
            <Text style={[styles.body, styles.paragraph]}>
              Feedback you send contains what you write, the calculator it is about, the kind of device, and your email if you
              give it. Please do not include information that could identify a patient.
            </Text>
          </>
        ) : (
          <Text style={[styles.body, styles.paragraph]}>
            There are no accounts, adverts or tracking. Clearing your browser’s site data or the app’s data removes
            everything CalDoc has saved.
          </Text>
        )}

        <Text style={styles.heading} accessibilityRole="header">About this project</Text>
        <Text testID="about-project" style={styles.body}>
          CalDoc is a portfolio project, not a certified medical device. The formulas are tested against worked examples
          from the published sources, but have not been independently reviewed by clinicians. Check any result before
          relying on it.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    color: '#1A1A1A',
    fontFamily: 'DMSans_700Bold',
    marginBottom: 12,
  },
  heading: {
    fontSize: 18,
    color: '#1A1A1A',
    fontFamily: 'DMSans_600SemiBold',
    marginTop: 28,
    marginBottom: 12,
  },
  paragraph: {
    marginTop: 12,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333333',
    fontFamily: 'DMSans_400Regular',
  },
});
