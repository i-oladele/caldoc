import Head from 'expo-router/head';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CALCULATIONS } from '@/data/calculations';
import { DisclaimerPoints } from '@/components/Disclaimer';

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
          Values you enter stay on this device and are not sent anywhere. CalDoc saves only your favourite calculators,
          the units you prefer, and that you have read this notice.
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
  body: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333333',
    fontFamily: 'DMSans_400Regular',
  },
});
