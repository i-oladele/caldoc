import type { CalculatorValues } from './types';
import { choice } from './fields';
import { num } from './form';

/** Total body water as a fraction of weight. */
const FRACTION: Record<string, [label: string, fraction: number]> = {
  child: ['Child', 0.6],
  man: ['Man', 0.6],
  woman: ['Woman', 0.5],
  olderMan: ['Man over 65', 0.5],
  olderWoman: ['Woman over 65', 0.45],
};

export const PATIENT = choice('patient', 'Patient', Object.entries(FRACTION).map(([value, [label]]) => [label, value]));

/** Litres of body water, from the PATIENT field and weight. */
export const bodyWater = (values: CalculatorValues) => num(values, 'weight') * FRACTION[String(values.patient)][1];
