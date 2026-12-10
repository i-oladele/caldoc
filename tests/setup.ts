jest.mock('@react-native-async-storage/async-storage', () =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// The Android date dialogs are native modules that only exist in a real build. Tests that pick a
// date replace the dialog with the package's mockAndroidDialogDateChange helper.
for (const spec of ['NativeModuleDatePicker', 'NativeModuleTimePicker', 'NativeModuleMaterialDatePicker', 'NativeModuleMaterialTimePicker']) {
  jest.mock(`@react-native-community/datetimepicker/src/specs/${spec}`, () => ({
    __esModule: true,
    default: { open: jest.fn(), dismiss: jest.fn() },
  }));
}
