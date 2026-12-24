/**
 * Accounts and feedback through the real screens, using the on-device stand-in backend.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Platform } from 'react-native';

import { getCalculator } from '@/calculators';
import { localBackend, localFeedback } from '@/services/backend/local';
import { byTestId, queryByTestId, resetStorage, waitForCalculator } from './helpers';

// Switched off in the published app (constants/features.ts); these tests keep the code working.
jest.mock('@/constants/features', () => ({ ACCOUNTS_AND_FEEDBACK: true }));

beforeEach(async () => {
  await resetStorage();
});

const PASSWORD = 'correct horse battery';

async function openAccount() {
  await renderRouter('./app', { initialUrl: '/account' });
  await waitFor(() => expect(byTestId('account-tab-signIn')).toBeTruthy());
}

/** Creates an account through the form, starting on the account page. */
async function signUpThroughForm({ email = 'ada@example.com', specialty = 'none' } = {}) {
  await fireEvent.press(byTestId('account-tab-signUp'));
  await fireEvent.changeText(byTestId('account-email'), email);
  await fireEvent.changeText(byTestId('account-password'), PASSWORD);
  await fireEvent.changeText(byTestId('account-name'), 'Ada Lovelace');
  await fireEvent.press(byTestId('account-role-doctor'));
  await fireEvent.press(byTestId(`account-specialty-${specialty}`));
  await fireEvent.press(byTestId('account-submit'));
  await waitFor(() => expect(byTestId('account-signed-in')).toBeTruthy());
}

async function signInThroughForm(email: string, password: string) {
  await fireEvent.changeText(byTestId('account-email'), email);
  await fireEvent.changeText(byTestId('account-password'), password);
  await fireEvent.press(byTestId('account-submit'));
}

describe('accounts', () => {
  it('says accounts are kept on this device while no server is connected', async () => {
    await openAccount();
    expect(byTestId('account-preview-notice')).toHaveTextContent(/kept on this device/);
  });

  it('checks the sign-up form before creating an account', async () => {
    await openAccount();
    await fireEvent.press(byTestId('account-tab-signUp'));
    await fireEvent.press(byTestId('account-submit'));

    expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
    expect(screen.getByText('Use at least 8 characters.')).toBeTruthy();
    expect(screen.getByText('Enter your name.')).toBeTruthy();
    expect(screen.getByText('Choose your role.')).toBeTruthy();
    expect(queryByTestId('account-signed-in')).toBeNull();
  });

  it('creates an account and shows the user in the menu bar', async () => {
    await openAccount();
    await signUpThroughForm();

    expect(byTestId('account-signed-in')).toHaveTextContent(/ada@example.com/);
    await fireEvent.press(byTestId('menu-button'));
    expect(byTestId('nav-account')).toHaveProp('accessibilityLabel', 'Account: Ada Lovelace');
  });

  it('signs out and back in, and refuses a wrong password', async () => {
    await openAccount();
    await signUpThroughForm();

    await fireEvent.press(byTestId('account-sign-out'));
    await waitFor(() => expect(byTestId('account-tab-signIn')).toBeTruthy());

    await signInThroughForm('ADA@example.com ', 'wrong password');
    await waitFor(() => expect(screen.getByText('The email or password is not right.')).toBeTruthy());

    await signInThroughForm('ada@example.com', PASSWORD);
    await waitFor(() => expect(byTestId('account-signed-in')).toBeTruthy());
  });

  it('refuses a second account with the same email', async () => {
    await openAccount();
    await signUpThroughForm();
    await fireEvent.press(byTestId('account-sign-out'));
    await waitFor(() => expect(byTestId('account-tab-signIn')).toBeTruthy());

    await fireEvent.press(byTestId('account-tab-signUp'));
    await fireEvent.changeText(byTestId('account-email'), 'ada@example.com');
    await fireEvent.changeText(byTestId('account-password'), PASSWORD);
    await fireEvent.changeText(byTestId('account-name'), 'Someone Else');
    await fireEvent.press(byTestId('account-role-nurse'));
    await fireEvent.press(byTestId('account-submit'));
    await waitFor(() => expect(screen.getByText(/already exists/)).toBeTruthy());
  });

  it('puts the user\'s specialty first on the home screen', async () => {
    await openAccount();
    await signUpThroughForm({ specialty: 'nephrology' });

    await fireEvent.press(byTestId('menu-button'));
    await fireEvent.press(byTestId('home-link'));
    await waitFor(() => expect(byTestId('your-specialty-section')).toBeTruthy());
    expect(byTestId('your-specialty-egfr')).toBeTruthy();
  });

  it('updates the profile', async () => {
    await openAccount();
    await signUpThroughForm();

    await fireEvent.changeText(byTestId('account-name'), 'Ada King');
    await fireEvent.press(byTestId('account-save'));
    await waitFor(() => expect(byTestId('account-save')).toHaveTextContent('Saved'));
    await fireEvent.press(byTestId('menu-button'));
    expect(byTestId('nav-account')).toHaveProp('accessibilityLabel', 'Account: Ada King');
    expect((await localBackend.currentUser())?.profile.name).toBe('Ada King');
  });

  it('keeps favourites in the account and brings them back on another device', async () => {
    await openAccount();
    await signUpThroughForm();
    const user = (await localBackend.currentUser())!;

    await screen.unmount();
    await renderRouter('./app', { initialUrl: '/calculator/meld' });
    await waitForCalculator();
    await fireEvent.press(byTestId('favorite-meld'));
    await waitFor(async () => {
      const saved = JSON.parse((await AsyncStorage.getItem(`@caldoc_local/user_data/${user.id}`)) ?? 'null');
      expect(saved?.favorites).toEqual(['meld']);
    });

    // "Another device": the account is there, but this device's own favourites are not.
    await screen.unmount();
    await AsyncStorage.removeItem('@caldoc_favorites');
    await renderRouter('./app', { initialUrl: '/favorites' });
    await waitFor(() => expect(queryByTestId('calculator-link-meld')).not.toBeNull());
  });

  it('deletes the account only after confirmation', async () => {
    await openAccount();
    await signUpThroughForm();

    await fireEvent.press(byTestId('account-delete'));
    expect(byTestId('account-delete-confirm')).toBeTruthy();
    await fireEvent.press(byTestId('account-delete-cancel'));
    expect(queryByTestId('account-delete-confirm')).toBeNull();

    await fireEvent.press(byTestId('account-delete'));
    await fireEvent.press(byTestId('account-delete-confirm-button'));
    await waitFor(() => expect(byTestId('account-tab-signIn')).toBeTruthy());

    await signInThroughForm('ada@example.com', PASSWORD);
    await waitFor(() => expect(screen.getByText('The email or password is not right.')).toBeTruthy());
  });
});

describe('feedback', () => {
  it('reports a problem from a calculator, with the calculator attached', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/egfr' });
    await waitForCalculator();

    await fireEvent.press(byTestId('report-problem'));
    await waitFor(() => expect(byTestId('feedback-calculator')).toHaveTextContent(new RegExp(getCalculator('egfr')!.name.replace(/[()]/g, '.'))));
    expect(byTestId('feedback-preview-notice')).toBeTruthy();
    expect(byTestId('feedback-kind-problem')).toHaveProp('accessibilityState', expect.objectContaining({ checked: true }));

    await fireEvent.changeText(byTestId('feedback-message'), 'The result looks too low for a creatinine of 80.');
    await fireEvent.press(byTestId('feedback-submit'));
    await waitFor(() => expect(byTestId('feedback-sent')).toBeTruthy());

    expect(await localFeedback()).toEqual([
      expect.objectContaining({
        kind: 'problem',
        calculatorId: 'egfr',
        message: 'The result looks too low for a creatinine of 80.',
        platform: Platform.OS,
      }),
    ]);
  });

  it('asks for a message and a valid email', async () => {
    await renderRouter('./app', { initialUrl: '/feedback' });
    await waitFor(() => expect(byTestId('feedback-submit')).toBeTruthy());

    await fireEvent.press(byTestId('feedback-submit'));
    expect(screen.getByText('Please write at least 10 characters.')).toBeTruthy();

    await fireEvent.changeText(byTestId('feedback-message'), 'Please add the Wells score for PE.');
    await fireEvent.changeText(byTestId('feedback-email'), 'not-an-email');
    await fireEvent.press(byTestId('feedback-submit'));
    expect(screen.getByText('Enter a valid email address, or leave it empty.')).toBeTruthy();

    await fireEvent.changeText(byTestId('feedback-email'), 'me@example.com');
    await fireEvent.press(byTestId('feedback-submit'));
    await waitFor(() => expect(byTestId('feedback-sent')).toBeTruthy());
    expect(await localFeedback()).toEqual([expect.objectContaining({ kind: 'idea', email: 'me@example.com' })]);
  });

  it('can be detached from a calculator', async () => {
    await renderRouter('./app', { initialUrl: '/feedback?calculator=bmi' });
    await waitFor(() => expect(byTestId('feedback-calculator')).toBeTruthy());
    await fireEvent.press(byTestId('feedback-clear-calculator'));
    expect(queryByTestId('feedback-calculator')).toBeNull();
  });

  it('fills in a signed-in user\'s email and links the feedback to them', async () => {
    await openAccount();
    await signUpThroughForm();
    const user = (await localBackend.currentUser())!;

    await screen.unmount();
    await renderRouter('./app', { initialUrl: '/feedback' });
    await waitFor(() => expect(byTestId('feedback-email').props.value).toBe('ada@example.com'));
    await fireEvent.changeText(byTestId('feedback-message'), 'Love the unit switch.');
    await fireEvent.press(byTestId('feedback-submit'));
    await waitFor(() => expect(byTestId('feedback-sent')).toBeTruthy());
    await act(async () => {});
    expect(await localFeedback()).toEqual([expect.objectContaining({ userId: user.id })]);
  });
});
