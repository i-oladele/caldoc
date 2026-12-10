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

// The preset's expo-crypto stand-in returns nothing; the local backend needs real hashes and ids.
jest.mock('expo-crypto', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const nodeCrypto = require('crypto');
  return {
    CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
    digestStringAsync: async (_algorithm: string, data: string) => nodeCrypto.createHash('sha256').update(data).digest('hex'),
    randomUUID: () => nodeCrypto.randomUUID(),
  };
});

// The first render of the app in each screen-test file compiles a lot of code when Jest's cache is
// cold (as on a fresh CI machine), which can take longer than Jest's default 5 seconds.
jest.setTimeout(30000);
