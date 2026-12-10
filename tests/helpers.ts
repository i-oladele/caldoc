import { runCalculator } from '@/calculators/form';
import type { CalculationResult, CalculatorConfig, CalculatorValues } from '@/calculators/types';

export type RunOutcome =
  | { ok: true; result: CalculationResult }
  | { ok: false; errors: Record<string, string> | string };

/** Runs a calculator the way the app does: field checks, the calculator's own checks, then calculate. */
export function run(config: CalculatorConfig, values: CalculatorValues): RunOutcome {
  const outcome = runCalculator(config, values);
  if (outcome.ok) return outcome;
  return { ok: false, errors: outcome.formError ?? outcome.fieldErrors };
}

/** Runs a calculator and fails the test if validation rejects the inputs. */
export function calc(config: CalculatorConfig, values: CalculatorValues): CalculationResult {
  const outcome = run(config, values);
  if (!outcome.ok) {
    throw new Error(`${config.id}: validation rejected the inputs: ${JSON.stringify(outcome.errors)}`);
  }
  return outcome.result;
}
