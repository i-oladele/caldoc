import { StyleSheet, Text, View } from 'react-native';

import { formatResult } from '@/calculators/form';
import type { CalculationStatus } from '@/calculators/types';
import { calculatorColors as colors } from './theme';

interface CalculatorResultProps {
  result: number;
  headline?: string;
  interpretation: string;
  resultUnit: string;
  status?: CalculationStatus;
}

const STATUS_STYLES = {
  success: { container: { backgroundColor: '#F0FDF4', borderColor: '#86EFAC' }, value: '#15803D' },
  warning: { container: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }, value: '#B45309' },
  danger: { container: { backgroundColor: '#FEF2F2', borderColor: '#FCA5A5' }, value: '#B91C1C' },
} as const;

export function CalculatorResult({ result, headline, interpretation, resultUnit, status }: CalculatorResultProps) {
  const statusStyles = status ? STATUS_STYLES[status] : null;
  const lines = interpretation ? interpretation.split('\n') : [];
  const value = formatResult(result);

  return (
    <View
      testID="calculator-result"
      style={[styles.container, statusStyles?.container]}
      accessibilityLiveRegion="polite"
    >
      <Text style={styles.sectionTitle} accessibilityRole="header">Result</Text>
      <View style={styles.valueRow} accessible accessibilityLabel={`${value} ${resultUnit}`.trim()}>
        <Text testID="calculator-result-value" style={[styles.value, statusStyles && { color: statusStyles.value }]}>
          {value}
        </Text>
        {resultUnit ? <Text style={styles.unit}>{resultUnit}</Text> : null}
      </View>

      {headline || lines.length > 0 ? (
        <View style={styles.interpretation}>
          {headline ? <Text style={[styles.interpretationText, styles.headline]}>{headline}</Text> : null}
          {lines.map((line, index) =>
            line.trim() ? (
              <Text key={index} style={styles.interpretationText}>
                {line}
              </Text>
            ) : (
              <View key={index} style={styles.spacer} />
            ),
          )}
        </View>
      ) : null}

      <Text testID="result-disclaimer" style={styles.disclaimer}>
        A decision aid, not a substitute for clinical judgement. Check the inputs, and the formula and
        references on the Info tab.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    color: colors.textMuted,
    fontFamily: 'DMSans_500Medium',
    marginBottom: 8,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
  },
  value: {
    fontSize: 34,
    lineHeight: 40,
    fontFamily: 'DMSans_700Bold',
    color: colors.primary,
  },
  unit: {
    fontSize: 18,
    lineHeight: 30,
    color: colors.textMuted,
    fontFamily: 'DMSans_400Regular',
    marginLeft: 6,
  },
  interpretation: {
    marginTop: 16,
  },
  interpretationText: {
    fontSize: 17,
    lineHeight: 25,
    color: '#111111',
    fontFamily: 'DMSans_400Regular',
  },
  headline: {
    fontFamily: 'DMSans_700Bold',
    marginBottom: 8,
  },
  disclaimer: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0, 0, 0, 0.15)',
    fontSize: 13,
    lineHeight: 18,
    color: colors.textMuted,
    fontFamily: 'DMSans_400Regular',
  },
  spacer: {
    height: 8,
  },
});
