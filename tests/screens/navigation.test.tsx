/**
 * The app's flows through the real routes: searching and browsing, the menu, favourites and
 * recent calculators, old links, and what the calculator screen shows when inputs are missing or
 * changed. Jest's window is phone-sized, so these use the phone layout (menu instead of sidebar).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Share, StyleSheet } from 'react-native';

import { getCalculator } from '@/calculators';
import { dark, light } from '@/constants/colors';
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
  it('lists no calculators until you search or pick a specialty, and offers shortcuts instead', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();

    expect(queryByTestId('search-results')).toBeNull();
    expect(queryByTestId('calculator-link-bmi')).toBeNull();
    expect(byTestId('home-popular-section')).toBeTruthy();
    expect(byTestId('browse-all-link')).toBeTruthy();
  });

  it('shows matches as you type and opens one at /calculator/<id>', async () => {
    const app = await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();

    await fireEvent.changeText(byTestId('search-input'), 'egfr');
    await fireEvent.press(byTestId('calculator-link-egfr'));

    await waitForCalculator();
    expect(app.getPathname()).toBe('/calculator/egfr');
    expect(byTestId('calculator-title')).toHaveTextContent(getCalculator('egfr')!.name);
  });

  it('narrows the matches as you type', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();

    await fireEvent.changeText(byTestId('search-input'), 'glasgow');
    expect(queryByTestId('calculator-link-gcs')).not.toBeNull();
    expect(queryByTestId('calculator-link-glasgow-blatchford')).not.toBeNull();
    expect(queryByTestId('calculator-link-bmi')).toBeNull();
    expect(byTestId('result-count')).toHaveTextContent('3 calculators');

    await fireEvent.press(byTestId('search-clear'));
    expect(queryByTestId('search-results')).toBeNull();
  });

  it('suggests calculators for a misspelt word, without opening one on Enter', async () => {
    const app = await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    await fireEvent.changeText(byTestId('search-input'), 'artesunte');
    expect(byTestId('result-count')).toHaveTextContent(/Did you mean/);
    expect(byTestId('calculator-link-artesunate-dose')).toBeTruthy();
    expect(byTestId('request-calculator')).toBeTruthy();
    await fireEvent(byTestId('search-input'), 'submitEditing');
    expect(app.getPathname()).toBe('/');
  });

  it('opens the best match when you press Enter', async () => {
    const app = await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    await fireEvent.changeText(byTestId('search-input'), 'kidney function');
    await fireEvent(byTestId('search-input'), 'submitEditing');
    await waitForCalculator();
    expect(['/calculator/egfr', '/calculator/creatinine-clearance']).toContain(app.getPathname());
  });

  it('remembers recently opened calculators', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/sofa' });
    await waitForCalculator();
    await fireEvent.press(byTestId('menu-button'));
    await fireEvent.press(byTestId('home-link'));
    await waitForHome();
    expect(byTestId('home-recent-sofa')).toBeTruthy();
  });
});

describe('sidebar (the menu on phones)', () => {
  it('has the logo, New search, favourites, recent, Feedback and About, and nothing else', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    await fireEvent.press(byTestId('menu-button'));

    for (const id of ['home-link', 'nav-new-search', 'sidebar-favorites', 'sidebar-recent', 'nav-feedback', 'nav-about']) {
      expect(byTestId(id)).toBeTruthy();
    }
    expect(queryByTestId('nav-account')).toBeNull();
    expect(visibleText()).not.toContain('Specialties');
    expect(queryByTestId('nav-browse')).toBeNull();
    expect(queryByTestId('nav-favorites')).toBeNull();
  });

  it('opens a page and closes', async () => {
    const app = await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    await fireEvent.press(byTestId('menu-button'));
    await fireEvent.press(byTestId('nav-about'));
    await waitFor(() => expect(app.getPathname()).toBe('/about'));
    expect(queryByTestId('menu-drawer')).toBeNull();
  });

  it('starts a new, empty search from any page', async () => {
    const app = await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    await fireEvent.changeText(byTestId('search-input'), 'meld');
    await fireEvent.press(byTestId('calculator-link-meld'));
    await waitForCalculator();

    await fireEvent.press(byTestId('menu-button'));
    await fireEvent.press(byTestId('nav-new-search'));
    await waitForHome();
    expect(app.getPathname()).toBe('/');
    expect(byTestId('search-input').props.value).toBe('');
    expect(queryByTestId('search-results')).toBeNull();
  });

  it('clears the search when already on the home screen', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    await fireEvent.changeText(byTestId('search-input'), 'sofa');
    expect(byTestId('search-results')).toBeTruthy();

    await fireEvent.press(byTestId('menu-button'));
    await fireEvent.press(byTestId('nav-new-search'));
    await waitFor(() => expect(byTestId('search-input').props.value).toBe(''));
    expect(queryByTestId('search-results')).toBeNull();
  });
});

describe('browsing', () => {
  it('goes from Home to Browse, and from there to a specialty', async () => {
    const app = await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();

    await fireEvent.press(byTestId('browse-all-link'));
    await waitFor(() => expect(byTestId('browse-heading-hepatology')).toBeTruthy());

    await fireEvent.press(byTestId('browse-heading-hepatology'));
    await waitFor(() => expect(byTestId('specialty-page-hepatology')).toBeTruthy());
    expect(app.getPathname()).toBe('/browse/hepatology');
    expect(queryByTestId('calculator-link-meld')).not.toBeNull();
    expect(queryByTestId('calculator-link-bmi')).toBeNull();
  });

  it('shows hints when there are no favourites or recent calculators yet', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    await fireEvent.press(byTestId('menu-button'));

    expect(byTestId('sidebar-favorites-empty')).toBeTruthy();
    expect(byTestId('sidebar-recent-empty')).toBeTruthy();
  });

  it('lists favourites and recent calculators, and opens them', async () => {
    await AsyncStorage.setItem('@caldoc_favorites', JSON.stringify(['meld']));
    const app = await renderRouter('./app', { initialUrl: '/calculator/sofa' });
    await waitForCalculator();

    await fireEvent.press(byTestId('menu-button'));
    expect(byTestId('sidebar-favorite-meld')).toBeTruthy();
    expect(byTestId('sidebar-recent-sofa')).toBeTruthy();
    expect(byTestId('sidebar-favorites')).toHaveTextContent(/Favourites\s*1/);

    await fireEvent.press(byTestId('sidebar-favorite-meld'));
    await waitFor(() => expect(app.getPathname()).toBe('/calculator/meld'));
    expect(queryByTestId('menu-drawer')).toBeNull();
  });

  it('lists every calculator by specialty on the Browse page', async () => {
    await renderRouter('./app', { initialUrl: '/browse' });
    await waitFor(() => expect(byTestId('browse-section-cardiology')).toBeTruthy());
    expect(queryByTestId('calculator-link-alvarado')).not.toBeNull();
  });

  it('has a back button on inner pages', async () => {
    const app = await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    expect(queryByTestId('back-button')).toBeNull();
    await fireEvent.changeText(byTestId('search-input'), 'bmi');
    await fireEvent.press(byTestId('calculator-link-bmi'));
    await waitForCalculator();

    await fireEvent.press(byTestId('back-button'));
    await waitForHome();
    expect(app.getPathname()).toBe('/');
  });
});

describe('favorites', () => {
  it('saves a calculator from the search results, shows it on the Favourites page and remembers it', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();

    await fireEvent.changeText(byTestId('search-input'), 'meld');
    await fireEvent.press(byTestId('favorite-meld'));
    await act(async () => {});

    // Start the app again: the favorite must come back from storage.
    await screen.unmount();
    await renderRouter('./app', { initialUrl: '/favorites' });
    await waitFor(() => expect(queryByTestId('calculator-link-meld')).not.toBeNull());
    expect(queryByTestId('calculator-link-bmi')).toBeNull();

    expect(JSON.parse((await AsyncStorage.getItem('@caldoc_favorites'))!)).toEqual(['meld']);
  });

  it('opens a favorite at the same calculator route as the home list', async () => {
    await AsyncStorage.setItem('@caldoc_favorites', JSON.stringify(['bmi']));
    const app = await renderRouter('./app', { initialUrl: '/favorites' });
    await waitFor(() => expect(queryByTestId('calculator-link-bmi')).not.toBeNull());

    await fireEvent.press(byTestId('calculator-link-bmi'));
    await waitForCalculator();
    expect(app.getPathname()).toBe('/calculator/bmi');
  });

  it('can be toggled from the calculator screen', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitForCalculator();

    await fireEvent.press(byTestId('favorite-bmi'));
    await act(async () => {});
    expect(JSON.parse((await AsyncStorage.getItem('@caldoc_favorites'))!)).toEqual(['bmi']);
  });
});

describe('links', () => {
  it('sends old /calculator/<category>/<id> links to the calculator', async () => {
    const app = await renderRouter('./app', { initialUrl: '/calculator/cardiology/cha2ds2-vasc' });
    await waitForCalculator();
    expect(app.getPathname()).toBe('/calculator/cha2ds2-vasc');
  });

  it('shows a message for an unknown calculator instead of a blank screen', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/warfarin-dose' });
    await waitFor(() => expect(visibleText()).toContain('Calculator not found'));
  });
});

describe('calculator screen', () => {
  it('shows field messages and a summary when required inputs are missing', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/egfr' });
    await waitForCalculator();

    await fireEvent.press(byTestId('calculate-button'));

    expect(byTestId('form-error')).toHaveTextContent('Please correct the highlighted fields.');
    expect(queryByTestId('calculator-result')).toBeNull();
  });

  it('asks for every unanswered question', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/apgar' });
    await waitForCalculator();

    await fireEvent.press(byTestId('calculate-button'));

    expect(byTestId('form-error')).toHaveTextContent('Please correct the highlighted fields.');
    expect(screen.getAllByText('Choose an option.')).toHaveLength(5);
  });

  it('shows a cross-field message under the field it concerns', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/map' });
    await waitForCalculator();
    await enterValues(getCalculator('map')!, { systolic: '80', diastolic: '120' });
    await fireEvent.press(byTestId('calculate-button'));

    expect(visibleText()).toContain('Diastolic BP must be lower than systolic BP.');
    expect(queryByTestId('calculator-result')).toBeNull();
  });

  it('refuses a comma that could be a thousands separator instead of reading 1,200 as 1.2', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/gravity-infusion' });
    await waitForCalculator();
    await enterValues(getCalculator('gravity-infusion')!, { volume: '1,000', time: '8', timeUnit: 'h', dropFactor: '20' });
    await fireEvent.press(byTestId('calculate-button'));

    expect(visibleText()).toContain('Write the number without a comma');
    expect(queryByTestId('calculator-result')).toBeNull();
    // What was typed stays as typed.
    expect(byTestId('field-volume').props.value).toBe('1,000');
  });

  it('shows a disclaimer with every result', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitForCalculator();
    await enterValues(getCalculator('bmi')!, { weight: '70', height: '175' });
    await fireEvent.press(byTestId('calculate-button'));

    expect(byTestId('result-disclaimer')).toHaveTextContent(/decision aid/);
  });

  it('keeps the result up to date as inputs change, and hides it while one is missing', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitForCalculator();
    await enterValues(getCalculator('bmi')!, { weight: '70', height: '175' });
    await fireEvent.press(byTestId('calculate-button'));
    expect(byTestId('calculator-result-value')).toHaveTextContent('22.9');

    await fireEvent.changeText(byTestId('field-weight'), '80');
    expect(byTestId('calculator-result-value')).toHaveTextContent('26.1');

    await fireEvent.changeText(byTestId('field-weight'), '');
    expect(queryByTestId('calculator-result')).toBeNull();
    expect(byTestId('result-waiting')).toBeTruthy();

    // Out of range is never calculated either.
    await fireEvent.changeText(byTestId('field-weight'), '8000');
    expect(queryByTestId('calculator-result')).toBeNull();
  });

  it('shows no result before Calculate is pressed', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitForCalculator();
    await enterValues(getCalculator('bmi')!, { weight: '70', height: '175' });
    expect(queryByTestId('calculator-result')).toBeNull();
  });

  it('counts the answers on a long form, then shows the result beside the button', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/apgar' });
    await waitForCalculator();
    const apgar = getCalculator('apgar')!;
    expect(byTestId('bar-progress')).toHaveTextContent('0 of 5 answered');
    const values = Object.fromEntries(apgar.fields.map(field => [field.id, field.options!.at(-1)!.value]));
    await fireEvent.press(byTestId(`field-${apgar.fields[0].id}-${values[apgar.fields[0].id]}`));
    expect(byTestId('bar-progress')).toHaveTextContent('1 of 5 answered');

    await enterValues(apgar, values);
    await fireEvent.press(byTestId('calculate-button'));
    expect(byTestId('bar-result')).toHaveTextContent(new RegExp(`^${byTestId('calculator-result-value').children.join('')}`));
  });

  it('shares the result as text', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    await renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitForCalculator();
    await enterValues(getCalculator('bmi')!, { weight: '70', height: '175' });
    await fireEvent.press(byTestId('calculate-button'));
    await fireEvent.press(byTestId('share-result'));
    expect(share.mock.calls[0][0]).toEqual({ title: getCalculator('bmi')!.name, message: expect.stringContaining('Result: 22.9') });
    share.mockRestore();
  });

  it('accepts a decimal comma', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/map' });
    await waitForCalculator();
    await enterValues(getCalculator('map')!, { systolic: '120,5', diastolic: '80' });
    await fireEvent.press(byTestId('calculate-button'));
    expect(byTestId('calculator-result-value')).toHaveTextContent('93.5');
  });

  it('resets inputs, messages and the result', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitForCalculator();
    await enterValues(getCalculator('bmi')!, { weight: '70', height: '175' });
    await fireEvent.press(byTestId('calculate-button'));

    await fireEvent.press(byTestId('reset-button'));

    expect(queryByTestId('calculator-result')).toBeNull();
    expect(byTestId('field-weight').props.value).toBe('');
  });

  it('shows the formula and references on the Info tab', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/egfr' });
    await waitForCalculator();

    await fireEvent.press(byTestId('tab-info'));

    expect(visibleText()).toContain('Inker LA');
    expect(queryByTestId('calculate-button')).toBeNull();
  });
});

describe('units', () => {
  it('converts a value entered in another unit, and shows the result in that unit where it has one', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/corrected-calcium' });
    await waitForCalculator();
    await enterValues(getCalculator('corrected-calcium')!, {
      totalCalcium: '2.0', totalCalciumUnit: 'mmol/L', albumin: '25', albuminUnit: 'g/L',
    });
    await fireEvent.press(byTestId('calculate-button'));

    expect(byTestId('calculator-result-value')).toHaveTextContent('2.3');
    expect(byTestId('calculator-result')).toHaveTextContent(/mmol\/L/);
  });

  it('remembers a unit choice across calculators and restarts, for every value measured in the same units', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/egfr' });
    await waitForCalculator();
    await fireEvent.press(byTestId('field-creatinine-unit-umol/L'));
    await act(async () => {});

    await screen.unmount();
    await renderRouter('./app', { initialUrl: '/calculator/meld' });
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

describe('appearance', () => {
  it('can be set to dark on the About page, and is remembered', async () => {
    const titleColor = (testID: string) => StyleSheet.flatten(byTestId(testID).props.style).color;
    await renderRouter('./app', { initialUrl: '/about' });
    await waitFor(() => expect(byTestId('about-project')).toBeTruthy());
    expect(titleColor('about-project')).toBe(light.textSecondary);
    await fireEvent.press(byTestId('theme-dark'));
    expect(titleColor('about-project')).toBe(dark.textSecondary);
    await act(async () => {});

    await screen.unmount();
    await renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitForCalculator();
    expect(titleColor('calculator-title')).toBe(dark.text);
  });
});

describe('disclaimer', () => {
  it('is shown on first launch, before any calculator, and is remembered once accepted', async () => {
    await resetStorage({ disclaimerAccepted: false });
    await renderRouter('./app', { initialUrl: '/calculator/bmi' });
    await waitFor(() => expect(byTestId('disclaimer-title')).toBeTruthy());
    expect(queryByTestId('calculate-button')).toBeNull();

    await fireEvent.press(byTestId('disclaimer-accept'));
    // The link that opened the app still goes to the calculator.
    await waitForCalculator();

    await screen.unmount();
    await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    expect(queryByTestId('disclaimer-title')).toBeNull();
  });

  it('can be read again on the About page', async () => {
    const app = await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    await fireEvent.press(byTestId('menu-button'));
    await fireEvent.press(byTestId('nav-about'));
    await waitFor(() => expect(visibleText()).toContain('Using CalDoc safely'));
    expect(app.getPathname()).toBe('/about');
    expect(visibleText()).toContain('decision aid');
  });
});

describe('accounts, switched off', () => {
  it('/account leads home', async () => {
    const app = await renderRouter('./app', { initialUrl: '/account' });
    await waitForHome();
    expect(app.getPathname()).toBe('/');
  });

  it('the About page says what CalDoc is and keeps', async () => {
    await renderRouter('./app', { initialUrl: '/about' });
    await waitFor(() => expect(byTestId('about-project')).toHaveTextContent(/portfolio project, not a certified medical device/));
    expect(visibleText()).toContain('no accounts, adverts or tracking');
  });
});

describe('specialty filter', () => {
  it('shows only the chosen specialty, and all of them again', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();

    await fireEvent.press(byTestId('specialty-hepatology'));
    expect(queryByTestId('calculator-link-meld')).not.toBeNull();
    expect(queryByTestId('calculator-link-child-pugh')).not.toBeNull();
    expect(queryByTestId('calculator-link-bmi')).toBeNull();

    // "All" removes the filter, which brings back the shortcuts rather than listing everything.
    await fireEvent.press(byTestId('specialty-all'));
    expect(queryByTestId('search-results')).toBeNull();
    expect(byTestId('home-popular-section')).toBeTruthy();
  });

  it('finds calculators by specialty name, including British spellings', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await waitForHome();
    await fireEvent.changeText(byTestId('search-input'), 'paediatrics');
    expect(queryByTestId('calculator-link-apgar')).not.toBeNull();
    expect(queryByTestId('calculator-link-meld')).toBeNull();
  });
});

it('does not show a Donate button in the iOS and Android apps', async () => {
  await renderRouter('./app', { initialUrl: '/' });
  await waitForHome();
  expect(queryByTestId('donate-button')).toBeNull();
});
