import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { Platform } from 'react-native';

import { unitKey } from '@/calculators/form';
import type { CalculatorConfig, CalculatorValues, InputField } from '@/calculators/types';
import { parseIsoDate } from '@/utils/dates';

import { DISCLAIMER_STORAGE_KEY } from '@/components/Disclaimer';

export const byTestId = (testID: string) => screen.getByTestId(testID);

/** A returning user: nothing saved except that the disclaimer was accepted. */
export async function resetStorage({ disclaimerAccepted = true } = {}) {
  await AsyncStorage.clear();
  if (disclaimerAccepted) await AsyncStorage.setItem(DISCLAIMER_STORAGE_KEY, '1');
}
export const queryByTestId = (testID: string) => screen.queryByTestId(testID);

/** A Date at local noon on the given 'YYYY-MM-DD' day, as a native picker would return it. */
const pickerDate = (iso: string) => {
  const utc = new Date(parseIsoDate(iso)!);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), 12);
};

/** Chooses a date the way a user would: the Android dialog, or the inline iOS calendar. */
async function enterDate(field: InputField, iso: string) {
  const testID = `field-${field.id}`;
  if (Platform.OS === 'android') {
    // The package's own Jest helper stands in for the system date dialog.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { mockAndroidDialogDateChange } = require('@react-native-community/datetimepicker/jest');
    mockAndroidDialogDateChange(pickerDate(iso));
    await fireEvent.press(byTestId(testID));
    // The dialog resolves asynchronously.
    await act(async () => {});
    return;
  }
  await fireEvent.press(byTestId(testID));
  await fireEvent(byTestId(`${testID}-picker`), 'change', {
    nativeEvent: { timestamp: pickerDate(iso).getTime(), utcOffset: 0 },
  });
  await fireEvent.press(screen.getByText('Done'));
}

/** Fills in a calculator form through its controls: typing, tapping options and units, ticking boxes, picking dates. */
export async function enterValues(config: CalculatorConfig, values: CalculatorValues) {
  for (const field of config.fields) {
    const unit = values[unitKey(field.id)];
    if (field.units && typeof unit === 'string') {
      await fireEvent.press(byTestId(`field-${field.id}-unit-${unit}`));
    }
    const value = values[field.id];
    if (value === undefined || value === false || value === '') continue;
    switch (field.type) {
      case 'select':
      case 'radio':
        await fireEvent.press(byTestId(`field-${field.id}-${value}`));
        break;
      case 'checkbox':
        await fireEvent.press(byTestId(`field-${field.id}`));
        break;
      case 'date':
        await enterDate(field, String(value));
        break;
      default:
        await fireEvent.changeText(byTestId(`field-${field.id}`), String(value));
    }
  }
}

/** Waits for the root layout (which loads fonts first) to show the calculator form. */
export async function waitForCalculator() {
  await waitFor(() => expect(byTestId('calculate-button')).toBeTruthy());
}
