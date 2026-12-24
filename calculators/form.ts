import type { CalculationResult, CalculatorConfig, CalculatorValues, InputField, UnitOption } from './types';

/** The form value that holds the unit chosen for a field with several units. */
export const unitKey = (fieldId: string) => `${fieldId}Unit`;

/**
 * Identifies a set of units (e.g. mg/dL or µmol/L), so a unit chosen for one field can be
 * offered first for every field that measures in the same units, in any calculator.
 */
export const unitSetKey = (units: readonly UnitOption[]) => units.map(unit => unit.value).sort().join('|');

/** The unit chosen for a field, or its base unit. */
export function selectedUnit(field: InputField, values: CalculatorValues): UnitOption | undefined {
  if (!field.units?.length) return undefined;
  return field.units.find(unit => unit.value === values[unitKey(field.id)]) ?? field.units[0];
}

/** The values a calculator form starts with (and returns to on reset). */
export function initialValues(
  config: CalculatorConfig,
  preferredUnits: Readonly<Record<string, string>> = {},
): CalculatorValues {
  const values: CalculatorValues = {};
  for (const field of config.fields) {
    const value = typeof field.defaultValue === 'function' ? field.defaultValue() : field.defaultValue;
    if (value !== undefined && value !== '') {
      values[field.id] = value;
    }
    if (field.units?.length) {
      const preferred = preferredUnits[unitSetKey(field.units)];
      values[unitKey(field.id)] = field.units.some(unit => unit.value === preferred) ? preferred : field.units[0].value;
    }
  }
  return values;
}

const isBlank = (value: CalculatorValues[string] | undefined) =>
  value === undefined || value === false || (typeof value === 'string' && value.trim() === '');

/**
 * Sets the unit of one field, and of every other field in the form that is measured in the same
 * units and is still empty (choosing µmol/L for bilirubin also sets an empty creatinine to µmol/L).
 * A field that already has a value keeps its unit, so its meaning never changes behind the user.
 */
export function withUnit(config: CalculatorConfig, values: CalculatorValues, fieldId: string, unit: string): CalculatorValues {
  const field = config.fields.find(f => f.id === fieldId);
  if (!field?.units) return values;
  const set = unitSetKey(field.units);
  const next: CalculatorValues = { ...values, [unitKey(fieldId)]: unit };
  for (const other of config.fields) {
    if (other === field || !other.units || unitSetKey(other.units) !== set) continue;
    if (isBlank(values[other.id]) && other.units.some(u => u.value === unit)) {
      next[unitKey(other.id)] = unit;
    }
  }
  return next;
}

/** A decimal comma that could also be a thousands separator, such as 1,200. */
const AMBIGUOUS_COMMA = /^-?[1-9]\d{0,2}(,\d{3})+$/;
const NUMBER = /^-?(\d+\.?\d*|\.\d+)$/;

/**
 * Reads a number the way it was typed. A decimal comma is accepted (1,5 is 1.5), but a comma
 * that could be a thousands separator is refused rather than guessed at, because reading 1,200 mL
 * as 1.2 mL (or 1,5 as 15) would silently change the result.
 */
export function parseNumber(text: string): { value: number } | { error: string } {
  const trimmed = text.trim();
  if (AMBIGUOUS_COMMA.test(trimmed)) {
    return { error: 'Write the number without a comma, e.g. 1200 or 1.2.' };
  }
  const normalised = /^-?\d*,\d+$/.test(trimmed) ? trimmed.replace(',', '.') : trimmed;
  if (!NUMBER.test(normalised)) {
    return { error: 'Enter a number.' };
  }
  return { value: Number(normalised) };
}

/** A limit shown in the unit the user chose, to three significant figures. */
const showLimit = (baseValue: number, unit: UnitOption | undefined) =>
  String(Number((unit ? baseValue / unit.factor : baseValue).toPrecision(3)));

function rangeMessage(field: InputField, unit: UnitOption | undefined): string {
  const label = unit?.label ?? field.unit ?? '';
  const suffix = label ? ` ${label}` : '';
  const { min, max } = field;
  if (min !== undefined && max !== undefined) {
    return `Enter a value between ${showLimit(min, unit)} and ${showLimit(max, unit)}${suffix}.`;
  }
  if (min !== undefined) return `Enter a value of at least ${showLimit(min, unit)}${suffix}.`;
  return `Enter a value of at most ${showLimit(max!, unit)}${suffix}.`;
}

/**
 * Checks each field on its own: required fields are filled in, numbers are numbers within the
 * field's limits. Returns the values with numbers converted to their base units, ready for the
 * calculator, and a message for each field that failed.
 */
export function checkFields(
  config: CalculatorConfig,
  raw: CalculatorValues,
): { values: CalculatorValues; fieldErrors: Record<string, string> } {
  const values: CalculatorValues = { ...raw };
  const fieldErrors: Record<string, string> = {};

  for (const field of config.fields) {
    const value = raw[field.id];
    const required = field.type !== 'checkbox' && field.required !== false;

    if (field.type === 'checkbox') {
      values[field.id] = value === true;
      continue;
    }

    if (isBlank(value)) {
      delete values[field.id];
      if (required) {
        fieldErrors[field.id] =
          field.type === 'number' ? 'Enter a value.' : field.type === 'date' ? 'Choose a date.' : 'Choose an option.';
      }
      continue;
    }

    if (field.type === 'select' || field.type === 'radio') {
      if (!field.options?.some(option => option.value === value)) {
        fieldErrors[field.id] = 'Choose an option.';
      }
      continue;
    }

    if (field.type !== 'number') continue;

    const parsed = parseNumber(String(value));
    if ('error' in parsed) {
      fieldErrors[field.id] = parsed.error;
      continue;
    }
    const unit = selectedUnit(field, raw);
    const base = unit ? parsed.value * unit.factor : parsed.value;
    if ((field.min !== undefined && base < field.min) || (field.max !== undefined && base > field.max)) {
      fieldErrors[field.id] = rangeMessage(field, unit);
      continue;
    }
    values[field.id] = String(base);
  }

  return { values, fieldErrors };
}

export type CalculatorOutcome =
  | { ok: true; result: CalculationResult }
  | {
      ok: false;
      /** Messages to show under specific fields, keyed by field id. */
      fieldErrors: Record<string, string>;
      /** A message to show for the form as a whole, or null if every problem belongs to a field. */
      formError: string | null;
    };

const GENERIC_ERROR = 'Could not calculate a result from these values. Please check the inputs.';

/**
 * Checks the fields, then the calculator's own cross-field checks, then calculates: what the
 * calculator screen does when Calculate is pressed. Messages for fields the form shows go under
 * those fields; anything else becomes the form-level message so it is never silently dropped.
 */
export function runCalculator(config: CalculatorConfig, raw: CalculatorValues): CalculatorOutcome {
  const { values, fieldErrors } = checkFields(config, raw);
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors, formError: null };
  }

  let validation: ReturnType<NonNullable<CalculatorConfig['validate']>>;
  try {
    validation = config.validate ? config.validate(values) : null;
  } catch {
    return { ok: false, fieldErrors: {}, formError: GENERIC_ERROR };
  }

  if (typeof validation === 'string' && validation.trim() !== '') {
    return { ok: false, fieldErrors: {}, formError: validation };
  }

  if (validation && typeof validation === 'object') {
    const fieldIds = new Set(config.fields.map(field => field.id));
    const crossFieldErrors: Record<string, string> = {};
    const otherErrors: string[] = [];
    for (const [key, message] of Object.entries(validation)) {
      if (!message) continue;
      if (fieldIds.has(key)) crossFieldErrors[key] = message;
      else otherErrors.push(message);
    }
    if (Object.keys(crossFieldErrors).length > 0 || otherErrors.length > 0) {
      return {
        ok: false,
        fieldErrors: crossFieldErrors,
        formError: otherErrors.length > 0 ? otherErrors.join('\n') : null,
      };
    }
  }

  try {
    const result = config.calculate(values);
    if (!result || !Number.isFinite(result.result)) {
      return { ok: false, fieldErrors: {}, formError: GENERIC_ERROR };
    }
    return { ok: true, result };
  } catch {
    return { ok: false, fieldErrors: {}, formError: GENERIC_ERROR };
  }
}

/** How many of the fields that must be filled in have been, for the progress count on long forms. */
export function progress(config: CalculatorConfig, values: CalculatorValues): { answered: number; total: number } {
  const needed = config.fields.filter(field => field.type !== 'checkbox' && field.required !== false);
  return { answered: needed.filter(field => !isBlank(values[field.id])).length, total: needed.length };
}

/** A number from checked values ('' or a missing optional field gives NaN). */
export const num = (values: CalculatorValues, id: string): number => {
  const value = values[id];
  return typeof value === 'string' && value !== '' ? Number(value) : NaN;
};

/** Whether an optional number field was filled in. */
export const has = (values: CalculatorValues, id: string): boolean => typeof values[id] === 'string' && values[id] !== '';

/**
 * Formats a result for display: whole numbers as they are, anything else to at most two
 * decimal places without trailing zeros (so a GCS shows "15", not "15.00").
 */
export function formatResult(value: number): string {
  if (!Number.isFinite(value)) return '--';
  const rounded = Math.round(value * 100) / 100;
  // Avoid showing "-0" for tiny negative values.
  return String(Object.is(rounded, -0) ? 0 : rounded);
}
