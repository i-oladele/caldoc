import { Platform } from 'react-native';

import { SITE_URL } from '@/constants/links';
import type { Feedback } from './feedbackRules';

/** The web app sends to its own site; the phone apps need the full address. */
const ENDPOINT = `${Platform.OS === 'web' ? '' : SITE_URL}/api/feedback`;

const TIMEOUT_MS = 15_000;

/** Sends feedback to the server (worker/index.ts). Throws an error worded for the user if it was not saved. */
export async function sendFeedback(feedback: Omit<Feedback, 'platform'>): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let status = 0;
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...feedback, platform: Platform.OS }),
      signal: controller.signal,
    });
    status = response.status;
  } catch {
    throw new Error('Not sent: CalDoc could not be reached. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }
  // Anything but 201 means it was not saved, even a 200 (a page served in place of the server).
  if (status === 429) throw new Error('Not sent: too many messages in a short time. Please wait a minute and try again.');
  if (status !== 201) throw new Error('Not sent: something went wrong on our side. Please try again later.');
}
