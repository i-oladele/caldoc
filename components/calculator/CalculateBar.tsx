import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { CalculationStatus } from '@/calculators/types';
import { isHovered } from '@/components/ui';
import { themedStyles, useColors } from '@/context/ThemeContext';

export function CalculateButton({ onPress, label = 'Calculate' }: { onPress: () => void; label?: string }) {
  const styles = useStyles();
  return (
    <Pressable
      testID="calculate-button"
      accessibilityRole="button"
      onPress={onPress}
      style={state => [styles.button, isHovered(state) && styles.buttonHover, state.pressed && styles.buttonPressed]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

/** A message about the form as a whole. */
export function FormError({ message }: { message: string | null }) {
  const styles = useStyles();
  if (!message) return null;
  return (
    <Text testID="form-error" accessibilityRole="alert" style={styles.error}>
      {message}
    </Text>
  );
}

/**
 * Stays at the bottom of the screen on long forms: how many questions are answered, then the
 * result as it changes, beside the Calculate button.
 */
export function CalculateBar({
  progress,
  result,
  error,
  onPress,
}: {
  progress: { answered: number; total: number };
  result: { value: string; headline?: string; status?: CalculationStatus } | null;
  error: string | null;
  onPress: () => void;
}) {
  const styles = useStyles();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { answered, total } = progress;

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom + 10 }]}>
      <View style={styles.barContent}>
        <FormError message={error} />
        <View style={styles.barRow}>
          {result ? (
            <View style={styles.summary} testID="bar-result">
              <Text style={[styles.value, { color: result.status ? colors[result.status] : colors.primary }]} numberOfLines={1}>
                {result.value}
              </Text>
              {result.headline ? (
                <Text style={styles.detail} numberOfLines={1}>
                  {result.headline}
                </Text>
              ) : null}
            </View>
          ) : (
            <Text style={[styles.summary, styles.detail]} testID="bar-progress">
              {total === 0 ? 'Tick all that apply' : `${answered} of ${total} answered`}
            </Text>
          )}
          <CalculateButton onPress={onPress} label={result ? 'See result' : 'Calculate'} />
        </View>
      </View>
    </View>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    bar: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.surface,
      paddingTop: 10,
      paddingHorizontal: 16,
    },
    barContent: {
      width: '100%',
      maxWidth: 728,
      alignSelf: 'center',
    },
    barRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    summary: {
      flex: 1,
    },
    value: {
      fontSize: 18,
      lineHeight: 24,
      fontFamily: 'DMSans_700Bold',
    },
    detail: {
      fontSize: 14,
      lineHeight: 20,
      color: colors.textSecondary,
      fontFamily: 'DMSans_500Medium',
    },
    error: {
      color: colors.danger,
      backgroundColor: colors.dangerTint,
      fontSize: 14,
      lineHeight: 20,
      padding: 12,
      borderRadius: 8,
      marginBottom: 12,
      fontFamily: 'DMSans_500Medium',
    },
    button: {
      backgroundColor: colors.primaryFill,
      borderRadius: 8,
      minHeight: 50,
      paddingHorizontal: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    buttonHover: {
      backgroundColor: colors.primaryFillHover,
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
