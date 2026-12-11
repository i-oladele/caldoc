/**
 * The privacy policy and terms: where they are linked from, what they promise, and the draft
 * notice shown until the publisher's details are filled in (constants/legal.ts).
 */
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { LEGAL, legalDetailsComplete, orPlaceholder } from '@/constants/legal';
import { byTestId, resetStorage } from './helpers';

beforeEach(async () => {
  await resetStorage();
});

const text = () => JSON.stringify(screen.toJSON());

describe('legal pages', () => {
  it('are linked from the About page', async () => {
    const app = await renderRouter('./app', { initialUrl: '/about' });
    await waitFor(() => expect(byTestId('about-privacy')).toBeTruthy());
    await fireEvent.press(byTestId('about-privacy'));
    await waitFor(() => expect(byTestId('privacy-page')).toBeTruthy());
    expect(app.getPathname()).toBe('/privacy');
  });

  it('privacy policy: calculator inputs stay on the device, no ads or tracking, regulators listed', async () => {
    await renderRouter('./app', { initialUrl: '/privacy' });
    await waitFor(() => expect(byTestId('privacy-page')).toBeTruthy());
    const content = text();
    expect(content).toContain('never leave your device');
    expect(content).toContain('We do not show adverts.');
    expect(content).toContain('Nigeria Data Protection Commission');
    expect(content).toContain('Information Commissioner');
    expect(content).toContain('do not include information that could identify a patient');
  });

  it('terms: a decision aid, with clinical responsibility left with the user', async () => {
    await renderRouter('./app', { initialUrl: '/terms' });
    await waitFor(() => expect(byTestId('terms-page')).toBeTruthy());
    const content = text();
    expect(content).toContain('A decision aid, not medical advice');
    expect(content).toContain('You remain responsible for every clinical decision');
  });

  it('are marked as drafts, with visible placeholders, until the publisher details are filled in', async () => {
    expect(legalDetailsComplete()).toBe(LEGAL.publisher !== null && LEGAL.contactEmail !== null && LEGAL.governingLaw !== null && LEGAL.processors.every(p => p.name));
    if (legalDetailsComplete()) return;

    await renderRouter('./app', { initialUrl: '/privacy' });
    await waitFor(() => expect(byTestId('privacy-draft-notice')).toBeTruthy());
    expect(text()).toContain('to be confirmed');
  });

  it('are linked from the sign-up form and the feedback page', async () => {
    await renderRouter('./app', { initialUrl: '/account' });
    await waitFor(() => expect(byTestId('account-tab-signUp')).toBeTruthy());
    await fireEvent.press(byTestId('account-tab-signUp'));
    expect(byTestId('account-legal')).toHaveTextContent(/terms of use.*privacy policy/);

    await screen.unmount();
    await renderRouter('./app', { initialUrl: '/feedback' });
    await waitFor(() => expect(byTestId('feedback-privacy')).toBeTruthy());
  });
});

describe('orPlaceholder', () => {
  it('shows a value, or what is still to be confirmed', () => {
    expect(orPlaceholder('CalDoc Ltd', 'publisher')).toBe('CalDoc Ltd');
    expect(orPlaceholder(null, 'publisher')).toBe('[publisher to be confirmed]');
  });
});
