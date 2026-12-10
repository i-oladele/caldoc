/**
 * The app's flows through the real routes: finding a calculator, saving favorites, old links,
 * and what the calculator screen shows when inputs are missing or changed.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { getCalculator } from '@/calculators';
import { byTestId, enterValues, queryByTestId, waitForCalculator } from './helpers';

beforeEach(async () => {
  await AsyncStorage.clear();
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

  it('shows a message from calculators that report problems as plain text', async () => {
    renderRouter('./app', { initialUrl: '/calculator/apgar' });
    await waitForCalculator();

    fireEvent.press(byTestId('calculate-button'));

    expect(byTestId('form-error')).toHaveTextContent(/Please select a score/);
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
