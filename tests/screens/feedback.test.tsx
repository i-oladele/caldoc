/** Requesting a calculator, rating the app and reporting a problem, through the real screens. */
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Platform } from 'react-native';

import { getCalculator } from '@/calculators';
import { byTestId, queryByTestId, resetStorage, waitForCalculator } from './helpers';

const send = jest.fn();
const realFetch = global.fetch;

beforeEach(async () => {
  await resetStorage();
  send.mockReset().mockResolvedValue({ status: 201 });
  global.fetch = send;
});
afterAll(() => {
  global.fetch = realFetch;
});

const sentBody = () => JSON.parse(send.mock.calls[0][1].body);

async function open(url: string) {
  await renderRouter('./app', { initialUrl: url });
  await waitFor(() => expect(byTestId('feedback-submit')).toBeTruthy());
}

async function submit() {
  await fireEvent.press(byTestId('feedback-submit'));
}

describe('feedback', () => {
  it('offers to request what a search did not find, with the name filled in', async () => {
    await renderRouter('./app', { initialUrl: '/' });
    await waitFor(() => expect(byTestId('search-input')).toBeTruthy());
    await fireEvent.changeText(byTestId('search-input'), 'Ranson');
    await fireEvent.press(byTestId('request-calculator'));

    await waitFor(() => expect(byTestId('feedback-formula').props.value).toBe('Ranson'));
    await submit();
    await waitFor(() => expect(byTestId('feedback-sent')).toHaveTextContent(/Your request for “Ranson” has been sent/));
    expect(send.mock.calls[0][0]).toBe('https://caldoc.kunleoladele.com/api/feedback');
    expect(sentBody()).toEqual({ kind: 'formula', formula: 'Ranson', platform: Platform.OS });
  });

  it('takes a star rating with an optional comment', async () => {
    await open('/feedback?kind=rating');
    await submit();
    expect(screen.getByText('Choose from 1 to 5 stars.')).toBeTruthy();
    expect(send).not.toHaveBeenCalled();

    await fireEvent.press(byTestId('feedback-star-4'));
    expect(byTestId('feedback-star-4')).toHaveProp('accessibilityState', expect.objectContaining({ checked: true }));
    expect(screen.getByText('Very good')).toBeTruthy();
    await fireEvent.changeText(byTestId('feedback-message'), 'Dark mode');
    await submit();
    await waitFor(() => expect(byTestId('feedback-sent')).toBeTruthy());
    expect(sentBody()).toEqual({ kind: 'rating', rating: 4, message: 'Dark mode', platform: Platform.OS });

    // A second message starts from an empty form.
    await fireEvent.press(byTestId('feedback-again'));
    expect(byTestId('feedback-formula').props.value).toBe('');
    expect(byTestId('feedback-message').props.value).toBe('');
  });

  it('reports a problem from a calculator, which can be detached', async () => {
    await renderRouter('./app', { initialUrl: '/calculator/egfr' });
    await waitForCalculator();
    await fireEvent.press(byTestId('report-problem'));
    await waitFor(() => expect(byTestId('feedback-calculator')).toHaveTextContent(new RegExp(getCalculator('egfr')!.name.replace(/[()]/g, '.'))));

    await submit();
    expect(screen.getByText('Please write at least 10 characters.')).toBeTruthy();
    await fireEvent.changeText(byTestId('feedback-message'), 'The result looks too low for a creatinine of 80.');
    await submit();
    await waitFor(() => expect(byTestId('feedback-sent')).toBeTruthy());
    expect(sentBody()).toMatchObject({ kind: 'problem', calculatorId: 'egfr' });

    await screen.unmount();
    await open('/feedback?calculator=bmi');
    await fireEvent.press(byTestId('feedback-clear-calculator'));
    expect(queryByTestId('feedback-calculator')).toBeNull();
  });

  it.each([
    ['offline', () => send.mockRejectedValue(new TypeError('Network request failed')), /could not be reached/],
    ['too many messages', () => send.mockResolvedValue({ status: 429 }), /wait a minute/],
    ['a page in place of the server', () => send.mockResolvedValue({ status: 200 }), /something went wrong/],
  ])('keeps what was written and says so when not sent: %s', async (_, fail, message) => {
    fail();
    await open('/feedback?kind=other');
    await fireEvent.changeText(byTestId('feedback-message'), 'A message worth keeping.');
    await submit();
    await waitFor(() => expect(byTestId('feedback-error')).toHaveTextContent(message));
    expect(queryByTestId('feedback-sent')).toBeNull();
    expect(byTestId('feedback-message').props.value).toBe('A message worth keeping.');
  });
});
