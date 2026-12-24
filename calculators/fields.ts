import type { InputField, UnitOption } from './types';

/** Short ways to write the fields most calculators need. */

type Extra = Partial<Pick<InputField, 'hint' | 'required' | 'defaultValue' | 'placeholder'>>;

/** A number with one unit ('' for none). */
export const number = (id: string, label: string, min: number, max: number, unit = '', extra: Extra = {}): InputField => ({
  id,
  label,
  type: 'number',
  min,
  max,
  ...(unit ? { unit } : {}),
  keyboardType: 'decimal-pad',
  ...extra,
});

/** A number the user can enter in any of several units; min and max are in the base unit. */
export const measured = (
  id: string,
  label: string,
  units: UnitOption[],
  min: number,
  max: number,
  extra: Extra = {},
): InputField => ({ id, label, type: 'number', min, max, units, keyboardType: 'decimal-pad', ...extra });

/** One choice from a list of [label, value]. */
export const choice = (id: string, label: string, options: [label: string, value: string][], extra: Extra = {}): InputField => ({
  id,
  label,
  type: 'radio',
  options: options.map(([optionLabel, value]) => ({ label: optionLabel, value })),
  ...extra,
});

export const check = (id: string, label: string, hint?: string): InputField => ({
  id,
  label,
  type: 'checkbox',
  ...(hint ? { hint } : {}),
});

export const SEX = choice('sex', 'Sex', [['Male', 'male'], ['Female', 'female']]);

export const weightKg = (min = 1, max = 300, extra: Extra = {}) => number('weight', 'Weight', min, max, 'kg', extra);

/** Ages of children. Base: months. */
export const AGE_MONTHS: UnitOption[] = [
  { value: 'months', label: 'months', factor: 1 },
  { value: 'years', label: 'years', factor: 12 },
];

/**
 * Rounds to a number of decimal places, halves up. Going through 12 significant digits first
 * removes the tiny errors of decimal arithmetic, which can leave 125.5 as 125.49999999999999.
 */
export const round = (value: number, places = 0) => {
  const scale = 10 ** places;
  return Math.round(Number((value * scale).toPrecision(12))) / scale;
};

/** A number for running text: rounded, without trailing zeros. */
export const show = (value: number, places = 0) => String(round(value, places));
