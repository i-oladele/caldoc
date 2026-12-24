/**
 * What feedback may contain. Shared by the form (app/feedback.tsx) and the server that stores it
 * (worker/index.ts), so both apply the same rules. Keep this file free of React Native imports.
 */
export const FEEDBACK_KINDS = {
  formula: 'Request a calculator',
  rating: 'Rate CalDoc',
  problem: 'Report a problem',
  other: 'Something else',
} as const;

export type FeedbackKind = keyof typeof FEEDBACK_KINDS;

export interface Feedback {
  kind: FeedbackKind;
  /** The formula or score asked for, when kind is 'formula'. */
  formula?: string;
  /** 1 to 5 stars, when kind is 'rating'. */
  rating?: number;
  /** Required for a problem or something else, optional otherwise. */
  message?: string;
  /** The calculator a problem is about, if any. */
  calculatorId?: string;
  platform: string;
}

export const LIMITS = { formulaMin: 2, formulaMax: 120, messageMin: 10, messageMax: 2000 };

export const isFeedbackKind = (value: unknown): value is FeedbackKind =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(FEEDBACK_KINDS, value);

export type FeedbackErrors = Partial<Record<'formula' | 'rating' | 'message', string>>;

/** Problems with the answers, worded for the user; empty if they can be sent. */
export function checkFeedback({ kind, formula = '', rating, message = '' }: Omit<Feedback, 'platform'>): FeedbackErrors {
  const errors: FeedbackErrors = {};
  const length = message.trim().length;
  if (kind === 'formula') {
    const { length: name } = formula.trim();
    if (name < LIMITS.formulaMin) errors.formula = 'Enter the name of the formula or score.';
    if (name > LIMITS.formulaMax) errors.formula = `Keep the name under ${LIMITS.formulaMax} characters.`;
  }
  if (kind === 'rating' && !(Number.isInteger(rating) && rating! >= 1 && rating! <= 5)) errors.rating = 'Choose from 1 to 5 stars.';
  if ((kind === 'problem' || kind === 'other') && length < LIMITS.messageMin) {
    errors.message = `Please write at least ${LIMITS.messageMin} characters.`;
  }
  if (length > LIMITS.messageMax) errors.message = `Please keep it under ${LIMITS.messageMax} characters.`;
  return errors;
}

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : undefined);

/** Reads feedback sent to the server: only the fields its kind uses, or null if it is not valid. */
export function parseFeedback(input: unknown): Feedback | null {
  if (typeof input !== 'object' || input === null) return null;
  const { kind, formula, rating, message, calculatorId, platform } = input as Record<string, unknown>;
  if (!isFeedbackKind(kind)) return null;
  const id = text(calculatorId);
  const feedback: Feedback = {
    kind,
    formula: kind === 'formula' ? text(formula) : undefined,
    rating: kind === 'rating' && typeof rating === 'number' ? rating : undefined,
    message: text(message),
    calculatorId: kind === 'problem' && id && /^[a-z0-9-]{1,60}$/.test(id) ? id : undefined,
    platform: platform === 'ios' || platform === 'android' ? platform : 'web',
  };
  return Object.keys(checkFeedback(feedback)).length === 0 ? feedback : null;
}
