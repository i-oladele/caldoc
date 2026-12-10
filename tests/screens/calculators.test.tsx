/**
 * Opens every listed calculator through the router, fills it in through the form controls and
 * checks the result on screen. Runs as iOS and as Android (see jest.config.js).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter } from 'expo-router/testing-library';

import { getCalculator } from '@/calculators';
import { formatResult, runCalculator } from '@/calculators/form';
import { CALCULATIONS } from '@/data/calculations';
import { byTestId, enterValues, queryByTestId, waitForCalculator } from './helpers';
import { SAMPLE_INPUTS } from './sampleInputs';

// Units chosen in one test would otherwise carry over to the next calculator, as they do in the app.
beforeEach(async () => {
  await AsyncStorage.clear();
});

it('has sample inputs for every listed calculator', () => {
  expect(CALCULATIONS.map(c => c.id).filter(id => !SAMPLE_INPUTS[id])).toEqual([]);
});

describe.each(CALCULATIONS.map(c => c.id))('%s', id => {
  it('shows the result for inputs entered through the form', async () => {
    const config = getCalculator(id)!;
    const values = SAMPLE_INPUTS[id];
    const expected = runCalculator(config, values);
    if (!expected.ok) {
      throw new Error(`Sample inputs for ${id} fail validation: ${JSON.stringify(expected)}`);
    }

    renderRouter('./app', { initialUrl: `/calculator/${id}` });
    await waitForCalculator();
    expect(byTestId('calculator-title')).toHaveTextContent(config.name);

    await enterValues(config, values);
    fireEvent.press(byTestId('calculate-button'));

    expect(queryByTestId('form-error')).toBeNull();
    expect(byTestId('calculator-result-value')).toHaveTextContent(formatResult(expected.result.result));
  });
});
