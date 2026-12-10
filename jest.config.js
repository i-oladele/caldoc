const { getAndroidPreset, getIOSPreset } = require('jest-expo/config');

/**
 * Two kinds of tests:
 * - tests/*.test.ts check the calculators' logic and run once;
 * - tests/screens/*.test.tsx render the real app through Expo Router and run twice, as iOS and as
 *   Android, so platform-specific code (e.g. the date pickers) is exercised on each.
 * The web build is not rendered here: react-test-renderer with React Native Web never settles under
 * jsdom, so the web screens are checked in a real browser against `npm run build` instead.
 */
// watchPlugins and passWithNoTests are only accepted at the top level, not per project.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const shared = ({ watchPlugins, passWithNoTests, ...preset }) => ({
  ...preset,
  moduleNameMapper: {
    // SVGs are React components in the app (react-native-svg-transformer); tests get a stand-in.
    '\\.svg$': '<rootDir>/tests/mocks/svg.js',
    ...preset.moduleNameMapper,
    // The @/ alias from tsconfig.json.
    '^@/(.*)$': '<rootDir>/$1',
  },
  setupFilesAfterEnv: [...(preset.setupFilesAfterEnv ?? []), '<rootDir>/tests/setup.ts'],
  // Phosphor's icons ship as TypeScript source, so Jest has to compile them like the app's own code.
  transformIgnorePatterns: preset.transformIgnorePatterns.map(pattern =>
    pattern.replace('/node_modules/(?!(', '/node_modules/(?!(phosphor-react-native|'),
  ),
});

module.exports = {
  watchPlugins: require('jest-expo/jest-preset').watchPlugins,
  projects: [
    {
      ...shared(require('jest-expo/jest-preset')),
      displayName: 'logic',
      testMatch: ['<rootDir>/tests/*.test.ts'],
    },
    ...[getIOSPreset(), getAndroidPreset()].map(preset => ({
      ...shared(preset),
      testMatch: ['<rootDir>/tests/screens/**/*.test.tsx'],
    })),
  ],
};
