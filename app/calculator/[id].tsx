import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { getCalculator } from '@/calculators';
import { CalculatorScreen } from '@/components/calculator/CalculatorScreen';

export default function CalculatorRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const config = typeof id === 'string' ? getCalculator(id) : undefined;

  if (!config) {
    return (
      <View style={styles.notFound}>
        <Stack.Screen options={{ title: 'Calculator not found' }} />
        <Text style={styles.title}>Calculator not found</Text>
        <Text style={styles.body}>This calculator doesn’t exist or has been removed.</Text>
        <Link href="/" style={styles.link}>Go to all calculators</Link>
      </View>
    );
  }

  // The key gives each calculator fresh form state when moving between calculators.
  return <CalculatorScreen key={config.id} config={config} />;
}

const styles = StyleSheet.create({
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F8F9FA',
  },
  title: {
    fontSize: 22,
    color: '#1A1A1A',
    fontFamily: 'DMSans_700Bold',
    marginBottom: 8,
  },
  body: {
    fontSize: 16,
    color: '#666666',
    fontFamily: 'DMSans_400Regular',
    textAlign: 'center',
    marginBottom: 20,
  },
  link: {
    fontSize: 16,
    color: '#3D50B5',
    fontFamily: 'DMSans_600SemiBold',
  },
});
