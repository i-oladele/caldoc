import { createElement } from 'react';
import { StyleSheet, View } from 'react-native';

import type { DateFieldProps } from './DateField';
import { themedStyles, useColors } from '@/context/ThemeContext';

export type { DateFieldProps } from './DateField';

/** Web date field: the browser's own date input, which already gives a calendar and keyboard entry. */
export function DateField({ value, onChange, label, hasError, testID, errorId }: DateFieldProps) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <View style={[styles.field, hasError && styles.fieldError]}>
      {createElement('input', {
        type: 'date',
        value,
        'aria-label': label,
        'aria-invalid': hasError || undefined,
        'aria-describedby': hasError ? errorId : undefined,
        'data-testid': testID,
        onChange: (event: { target: { value: string } }) => onChange(event.target.value),
        style: {
          border: 'none',
          outline: 'none',
          background: 'transparent',
          font: 'inherit',
          fontFamily: 'DMSans_400Regular, sans-serif',
          fontSize: 16,
          color: colors.text,
          width: '100%',
          height: 54,
        },
      })}
    </View>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    field: {
      borderWidth: 1,
      borderColor: colors.fieldBorder,
      borderRadius: 8,
      paddingHorizontal: 16,
      backgroundColor: colors.surface,
    },
    fieldError: {
      borderColor: colors.danger,
      backgroundColor: colors.dangerTint,
    },
  }),
);
