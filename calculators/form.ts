import type { CalculationResult, CalculatorConfig, CalculatorValues } from './types';

/** The values a calculator form starts with (and returns to on reset). */
export function initialValues(config: CalculatorConfig): CalculatorValues {
  const values: CalculatorValues = {};
  for (const field of config.fields) {
    const value = typeof field.defaultValue === 'function' ? field.defaultValue() : field.defaultValue;
    if (value !== undefined && value !== '') {
      values[field.id] = value;
    }
  }
  return values;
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
 * Validates and then calculates, the way the calculator screen does. Validation messages for
 * fields the form shows go under those fields; anything else (a plain string, or a message for
 * a key that isn't a field) becomes the form-level message so it is never silently dropped.
 */
export function runCalculator(config: CalculatorConfig, values: CalculatorValues): CalculatorOutcome {
  let validation: ReturnType<CalculatorConfig['validate']>;
  try {
    validation = config.validate(values);
  } catch {
    return { ok: false, fieldErrors: {}, formError: GENERIC_ERROR };
  }

  if (typeof validation === 'string' && validation.trim() !== '') {
    return { ok: false, fieldErrors: {}, formError: validation };
  }

  if (validation && typeof validation === 'object') {
    const fieldIds = new Set(config.fields.map(field => field.id));
    const fieldErrors: Record<string, string> = {};
    const otherErrors: string[] = [];
    for (const [key, message] of Object.entries(validation)) {
      if (!message) continue;
      if (fieldIds.has(key)) fieldErrors[key] = message;
      else otherErrors.push(message);
    }
    if (Object.keys(fieldErrors).length > 0 || otherErrors.length > 0) {
      return {
        ok: false,
        fieldErrors,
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
