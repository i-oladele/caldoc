import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { formatResult } from '@/calculators/form';
import type { CalculationStatus } from '@/calculators/types';
import { headingLevel } from '@/components/ui/webProps';
import { themedStyles, useColors } from '@/context/ThemeContext';

interface CalculatorResultProps {
  result: number;
  headline?: string;
  interpretation: string;
  resultUnit: string;
  status?: CalculationStatus;
  /** Copy and share buttons, shown at the end of the card. */
  actions?: ReactNode;
}

export function CalculatorResult({ result, headline, interpretation, resultUnit, status, actions }: CalculatorResultProps) {
  const styles = useStyles();
  const colors = useColors();
  const lines = interpretation ? interpretation.split('\n') : [];
  const value = formatResult(result);

  return (
    <View
      testID="calculator-result"
      style={[styles.container, status && { backgroundColor: colors[`${status}Tint`], borderColor: colors[`${status}Border`] }]}
      // On the web the screen announces a short version instead (Announcer).
      accessibilityLiveRegion={Platform.OS === 'web' ? undefined : 'polite'}
    >
      <Text style={styles.sectionTitle} accessibilityRole="header" {...headingLevel(2)}>Result</Text>
      <View style={styles.valueRow} accessible accessibilityLabel={`${value} ${resultUnit}`.trim()}>
        <Text testID="calculator-result-value" style={[styles.value, status && { color: colors[status] }]}>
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

      {actions}

      <Text testID="result-disclaimer" style={styles.disclaimer}>
        A decision aid, not a substitute for clinical judgement. Check the inputs, and the formula and
        references on the Info tab.
      </Text>
    </View>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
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
      color: colors.text,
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
      borderTopColor: colors.divider,
      fontSize: 13,
      lineHeight: 18,
      color: colors.textMuted,
      fontFamily: 'DMSans_400Regular',
    },
    spacer: {
      height: 8,
    },
  }),
);
