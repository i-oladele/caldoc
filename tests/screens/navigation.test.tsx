/**
 * The app's flows through the real routes: finding a calculator, saving favorites, old links,
 * and what the calculator screen shows when inputs are missing or changed.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { getCalculator } from '@/calculators';
import { byTestId, enterValues, queryByTestId, resetStorage, waitForCalculator } from './helpers';

beforeEach(async () => {
  await resetStorage();
});

/** All text on screen, joined into one string. */
function visibleText(): string {
  const collect = (node: unknown): string => {
    if (typeof node === 'string') return node;
    if (Array.isArray(node)) return node.map(collect).join(' ');
    if (node && typeof node === 'object' && 'children' in node) {
      return collect((node as { children: unknown }).children ?? []);
    }
    return '';
  };
  return collect(screen.toJSON());
}

const waitForHome = () => waitFor(() => expect(byTestId('search-input')).toBeTruthy());

describe('home', () => {
  it('lists every calculator and opens one at /calculator/<id>', async () => {
    const app = renderRouter('./app', { initialUrl: '/' });
    await waitForHome();

    // The list is virtualised, so search rather than scroll to a calculator further down.
    fireEvent.changeText(byTestId('search-input'), 'egfr');
    fireEvent.press(byTestId('calculator-link-egfr'));

    await waitForCalculator();
    expect(app.getPathname()).toBe('/calculator/egfr');
    expect(byTestId('calculator-title')).toHaveTextContent(getCalculator('egfr')!.name);
  });

  it('filters the list as you type', async () => {
    renderRouter('./app', { initialUrl: '/' });
    await waitForHome();

    fireEvent.changeText(byTestId('search-input'), 'glasgow');
    expect(queryByTestId('calculator-link-gcs')).not.toBeNull();
    expect(queryByTestId('calculator-link-glasgow-blatchford')).not.toBeNull();
    expect(queryByTestId('calculator-link-bmi')).toBeNull();
  });
});

describe('favorites', () => {
  it('saves a calculator from the list, shows it on the Favorites tab and remembers it', async () => {
    renderRouter('./app', { initialUrl: '/' });
    await waitForHome();

    fireEvent.changeText(byTestId('search-input'), 'meld');
    fireEvent.press(byTestId('favorite-meld'));
    await act(async () => {});

    // Start the app again: the favorite must come back from storage.
    screen.unmount();
    renderRouter('./app', { initialUrl: '/favorites' });
    await waitFor(() => expect(queryByTestId('calculator-link-meld')).not.toBeNull());
    expect(queryByTestId('calculator-link-bmi')).toBeNull();

    expect(JSON.parse((await AsyncStorage.getItem('@caldoc_favorites'))!)).toEqual(['meld']);
  });

  it('opens a favorite at the same calculator route as the home list', async () => {
    await AsyncStorage.setItem('@caldoc_favorites', JSON.stringify(['bmi']));
    const app = renderRouter('./app', { initialUrl: '/favorites' });
    await waitFor(() => expect(queryByTestId('calculator-link-bmi')).not.toBeNull());

    fireEvent.press(byTestId('calculator-link-bmi'));
    await waitForCalculator();
    expect(app.getPathname()).toBe('/calculator/bmi');
  });

  it('can be toggled from the calculator screen header', async () => {
    renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitForCalculator();

    fireEvent.press(byTestId('favorite-bmi'));
    await act(async () => {});
    expect(JSON.parse((await AsyncStorage.getItem('@caldoc_favorites'))!)).toEqual(['bmi']);
  });
});

describe('links', () => {
  it('sends old /calculator/<category>/<id> links to the calculator', async () => {
    const app = renderRouter('./app', { initialUrl: '/calculator/cardiology/cha2ds2-vasc' });
    await waitForCalculator();
    expect(app.getPathname()).toBe('/calculator/cha2ds2-vasc');
  });

  it('shows a message for an unknown calculator instead of a blank screen', async () => {
    renderRouter('./app', { initialUrl: '/calculator/warfarin-dose' });
    await waitFor(() => expect(visibleText()).toContain('Calculator not found'));
  });
});

describe('calculator screen', () => {
  it('shows field messages and a summary when required inputs are missing', async () => {
    renderRouter('./app', { initialUrl: '/calculator/egfr' });
    await waitForCalculator();

    fireEvent.press(byTestId('calculate-button'));

    expect(byTestId('form-error')).toHaveTextContent('Please correct the highlighted fields.');
    expect(queryByTestId('calculator-result')).toBeNull();
  });

  it('asks for every unanswered question', async () => {
    renderRouter('./app', { initialUrl: '/calculator/apgar' });
    await waitForCalculator();

    fireEvent.press(byTestId('calculate-button'));

    expect(byTestId('form-error')).toHaveTextContent('Please correct the highlighted fields.');
    expect(screen.getAllByText('Choose an option.')).toHaveLength(5);
  });

  it('shows a cross-field message under the field it concerns', async () => {
    renderRouter('./app', { initialUrl: '/calculator/map' });
    await waitForCalculator();
    await enterValues(getCalculator('map')!, { systolic: '80', diastolic: '120' });
    fireEvent.press(byTestId('calculate-button'));

    expect(visibleText()).toContain('Diastolic BP must be lower than systolic BP.');
    expect(queryByTestId('calculator-result')).toBeNull();
  });

  it('refuses a comma that could be a thousands separator instead of reading 1,200 as 1.2', async () => {
    renderRouter('./app', { initialUrl: '/calculator/gravity-infusion' });
    await waitForCalculator();
    await enterValues(getCalculator('gravity-infusion')!, { volume: '1,000', time: '8', timeUnit: 'h', dropFactor: '20' });
    fireEvent.press(byTestId('calculate-button'));

    expect(visibleText()).toContain('Write the number without a comma');
    expect(queryByTestId('calculator-result')).toBeNull();
    // What was typed stays as typed.
    expect(byTestId('field-volume').props.value).toBe('1,000');
  });

  it('shows a disclaimer with every result', async () => {
    renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitForCalculator();
    await enterValues(getCalculator('bmi')!, { weight: '70', height: '175' });
    fireEvent.press(byTestId('calculate-button'));

    expect(byTestId('result-disclaimer')).toHaveTextContent(/decision aid/);
  });

  it('clears the result when an input changes, so a stale result is never shown', async () => {
    renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitForCalculator();
    await enterValues(getCalculator('bmi')!, { weight: '70', height: '175' });
    fireEvent.press(byTestId('calculate-button'));
    expect(byTestId('calculator-result-value')).toHaveTextContent('22.9');

    fireEvent.changeText(byTestId('field-weight'), '80');
    expect(queryByTestId('calculator-result')).toBeNull();
  });

  it('accepts a decimal comma', async () => {
    renderRouter('./app', { initialUrl: '/calculator/map' });
    await waitForCalculator();
    await enterValues(getCalculator('map')!, { systolic: '120,5', diastolic: '80' });
    fireEvent.press(byTestId('calculate-button'));
    expect(byTestId('calculator-result-value')).toHaveTextContent('93.5');
  });

  it('resets inputs, messages and the result', async () => {
    renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitForCalculator();
    await enterValues(getCalculator('bmi')!, { weight: '70', height: '175' });
    fireEvent.press(byTestId('calculate-button'));

    fireEvent.press(byTestId('reset-button'));

    expect(queryByTestId('calculator-result')).toBeNull();
    expect(byTestId('field-weight').props.value).toBe('');
  });

  it('shows the formula and references on the Info tab', async () => {
    renderRouter('./app', { initialUrl: '/calculator/egfr' });
    await waitForCalculator();

    fireEvent.press(byTestId('tab-info'));

    expect(visibleText()).toContain('Inker LA');
    expect(queryByTestId('calculate-button')).toBeNull();
  });
});

describe('units', () => {
  it('converts a value entered in another unit, and shows the result in that unit where it has one', async () => {
    renderRouter('./app', { initialUrl: '/calculator/corrected-calcium' });
    await waitForCalculator();
    await enterValues(getCalculator('corrected-calcium')!, {
      totalCalcium: '2.0', totalCalciumUnit: 'mmol/L', albumin: '25', albuminUnit: 'g/L',
    });
    fireEvent.press(byTestId('calculate-button'));

    expect(byTestId('calculator-result-value')).toHaveTextContent('2.3');
    expect(byTestId('calculator-result')).toHaveTextContent(/mmol\/L/);
  });

  it('remembers a unit choice across calculators and restarts, for every value measured in the same units', async () => {
    renderRouter('./app', { initialUrl: '/calculator/egfr' });
    await waitForCalculator();
    fireEvent.press(byTestId('field-creatinine-unit-umol/L'));
    await act(async () => {});

    screen.unmount();
    renderRouter('./app', { initialUrl: '/calculator/meld' });
    await waitForCalculator();
    await waitFor(() =>
      expect(byTestId('field-creatinine-unit-umol/L')).toHaveProp('accessibilityState', expect.objectContaining({ checked: true })),
    );
    // Bilirubin is also reported in mg/dL or µmol/L, so it follows the same choice.
    expect(byTestId('field-bilirubin-unit-umol/L')).toHaveProp('accessibilityState', expect.objectContaining({ checked: true }));
    // Sodium has a single unit and is unaffected.
    expect(queryByTestId('field-sodium-unit-umol/L')).toBeNull();
  });
});

describe('disclaimer', () => {
  it('is shown on first launch, before any calculator, and is remembered once accepted', async () => {
    await resetStorage({ disclaimerAccepted: false });
    renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitFor(() => expect(byTestId('disclaimer-title')).toBeTruthy());
    expect(queryByTestId('calculate-button')).toBeNull();

    fireEvent.press(byTestId('disclaimer-accept'));
    // The link that opened the app still goes to the calculator.
    await waitForCalculator();

    screen.unmount();
    renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    expect(queryByTestId('disclaimer-title')).toBeNull();
  });

  it('can be read again on the About page', async () => {
    const app = renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    fireEvent.press(byTestId('about-link'));
    await waitFor(() => expect(visibleText()).toContain('Using CalDoc safely'));
    expect(app.getPathname()).toBe('/about');
    expect(visibleText()).toContain('decision aid');
  });
});

describe('specialty filter', () => {
  it('shows only the chosen specialty, and all of them again', async () => {
    renderRouter('./app', { initialUrl: '/' });
    await waitForHome();

    fireEvent.press(byTestId('specialty-hepatology'));
    expect(queryByTestId('calculator-link-meld')).not.toBeNull();
    expect(queryByTestId('calculator-link-child-pugh')).not.toBeNull();
    expect(queryByTestId('calculator-link-bmi')).toBeNull();

    fireEvent.press(byTestId('specialty-all'));
    expect(queryByTestId('calculator-link-bmi')).not.toBeNull();
  });

  it('finds calculators by specialty name, including British spellings', async () => {
    renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    fireEvent.changeText(byTestId('search-input'), 'paediatrics');
    expect(queryByTestId('calculator-link-apgar')).not.toBeNull();
    expect(queryByTestId('calculator-link-meld')).toBeNull();
  });
});

it('does not show a Donate button in the iOS and Android apps', async () => {
  renderRouter('./app', { initialUrl: '/' });
  await waitForHome();
  expect(queryByTestId('donate-button')).toBeNull();
});
