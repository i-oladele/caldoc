import { useLocalSearchParams } from 'expo-router';

import { getCalculator } from '@/calculators';
import { CalculatorScreen } from '@/components/calculator/CalculatorScreen';
import { NotFound } from '@/components/NotFound';

export default function CalculatorRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const config = typeof id === 'string' ? getCalculator(id) : undefined;

  if (!config) {
    return <NotFound title="Calculator not found" message="This calculator doesn’t exist or has been removed." />;
  }

  // The key gives each calculator fresh form state when moving between calculators.
  return <CalculatorScreen key={config.id} config={config} />;
}
