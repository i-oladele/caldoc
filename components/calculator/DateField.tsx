import DateTimePicker, { DateTimePickerAndroid, DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatLongDate, localIsoDate, parseIsoDate } from '@/utils/dates';
import { themedStyles, useColors } from '@/context/ThemeContext';

export interface DateFieldProps {
  /** The selected date as 'YYYY-MM-DD', or '' when nothing is selected. */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
  hasError?: boolean;
  testID?: string;
  /** The id of the message shown under the field when it has an error (web). */
  errorId?: string;
}

/** A Date at local noon on the given calendar day, which is what the native pickers expect. */
const toPickerDate = (value: string): Date => {
  const time = parseIsoDate(value) ?? parseIsoDate(localIsoDate())!;
  const utc = new Date(time);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), 12);
};

/** Native date field: opens the system date dialog on Android and an inline calendar on iOS. */
export function DateField({ value, onChange, placeholder, label, hasError, testID }: DateFieldProps) {
  const styles = useStyles();
  const colors = useColors();
  const [iosPickerOpen, setIosPickerOpen] = useState(false);
  const selected = parseIsoDate(value);

  const handlePicked = (event: DateTimePickerEvent, date?: Date) => {
    if (event.type === 'set' && date) {
      onChange(localIsoDate(date));
    }
  };

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value: toPickerDate(value), mode: 'date', onChange: handlePicked });
    } else {
      setIosPickerOpen(open => !open);
    }
  };

  return (
    <View>
      <Pressable
        testID={testID}
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected === null ? 'not selected' : formatLongDate(selected)}`}
        accessibilityHint="Opens a date picker"
        style={[styles.field, hasError && styles.fieldError, iosPickerOpen && styles.fieldActive]}
      >
        <Text style={[styles.text, selected === null && styles.placeholder]}>
          {selected === null ? placeholder || 'Select a date' : formatLongDate(selected)}
        </Text>
      </Pressable>
      {Platform.OS === 'ios' && iosPickerOpen && (
        <View style={styles.iosPicker}>
          <DateTimePicker
            testID={testID ? `${testID}-picker` : undefined}
            value={toPickerDate(value)}
            mode="date"
            display="inline"
            accentColor={colors.primary}
            onChange={handlePicked}
          />
          <Pressable
            onPress={() => {
              // Closing without having moved the calendar still accepts the date it shows.
              if (selected === null) onChange(localIsoDate(toPickerDate(value)));
              setIosPickerOpen(false);
            }}
            accessibilityRole="button"
            style={styles.doneButton}
          >
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    field: {
      minHeight: 56,
      borderWidth: 1,
      borderColor: colors.fieldBorder,
      borderRadius: 8,
      paddingHorizontal: 16,
      justifyContent: 'center',
      backgroundColor: colors.surface,
    },
    fieldActive: {
      borderColor: colors.primary,
      backgroundColor: colors.primaryTint,
    },
    fieldError: {
      borderColor: colors.danger,
      backgroundColor: colors.dangerTint,
    },
    text: {
      fontSize: 16,
      color: colors.text,
      fontFamily: 'DMSans_400Regular',
    },
    placeholder: {
      color: colors.placeholder,
    },
    iosPicker: {
      marginTop: 8,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 8,
    },
    doneButton: {
      alignSelf: 'flex-end',
      paddingVertical: 12,
      paddingHorizontal: 16,
    },
    doneText: {
      color: colors.primary,
      fontSize: 16,
      fontFamily: 'DMSans_600SemiBold',
    },
  }),
);
