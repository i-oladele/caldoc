import type { CalculationResult, CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

export type RunOutcome =
  | { ok: true; result: CalculationResult }
  | { ok: false; errors: Record<string, string> | string };

/** Runs a calculator the way the app does: validate first, then calculate. */
export function run(config: CalculatorConfig, values: CalculatorValues): RunOutcome {
  const errors = config.validate(values);
  if (errors && (typeof errors === 'string' || Object.keys(errors).length > 0)) {
    return { ok: false, errors };
  }
  return { ok: true, result: config.calculate(values) };
}

/** Runs a calculator and fails the test if validation rejects the inputs. */
export function calc(config: CalculatorConfig, values: CalculatorValues): CalculationResult {
  const outcome = run(config, values);
  if (!outcome.ok) {
    throw new Error(`${config.id}: validation rejected the inputs: ${JSON.stringify(outcome.errors)}`);
  }
  return outcome.result;
}
