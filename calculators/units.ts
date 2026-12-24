import type { CalculatorValues, UnitOption } from './types';
import { num, unitKey } from './form';

/**
 * Units for lab values that are reported differently around the world. Each `factor` converts a
 * value in that unit to the base unit (factor 1), which is the unit the formulas are written in.
 * The first unit listed is the one selected until the user picks another.
 *
 * Conversion factors (molar masses): creatinine 88.4, bilirubin 17.1, cholesterol 38.67,
 * triglycerides 88.57, glucose 18.016, urea nitrogen 2.801, calcium 4.008, phosphate 3.097,
 * iron 5.585 (µg/dL per µmol/L); 1 kPa = 7.50062 mmHg.
 */
const option = (value: string, label: string, factor: number): UnitOption => ({ value, label, factor });

export const CREATININE = [option('mg/dL', 'mg/dL', 1), option('umol/L', 'µmol/L', 1 / 88.4)];
/** Urine creatinine is often reported in mmol/L where serum creatinine is in µmol/L. */
export const URINE_CREATININE = [...CREATININE, option('mmol/L', 'mmol/L', 1000 / 88.4)];
export const BILIRUBIN = [option('mg/dL', 'mg/dL', 1), option('umol/L', 'µmol/L', 1 / 17.1)];
export const CHOLESTEROL = [option('mg/dL', 'mg/dL', 1), option('mmol/L', 'mmol/L', 38.67)];
export const TRIGLYCERIDES = [option('mg/dL', 'mg/dL', 1), option('mmol/L', 'mmol/L', 88.57)];
export const GLUCOSE = [option('mg/dL', 'mg/dL', 1), option('mmol/L', 'mmol/L', 18.016)];
/** Base: blood urea nitrogen in mg/dL. Urea in mmol/L is converted to BUN. */
export const BUN = [option('mg/dL', 'mg/dL (BUN)', 1), option('mmol/L', 'mmol/L (urea)', 2.801)];
/** Base: urea in mmol/L. BUN in mg/dL is converted to urea. */
export const UREA = [option('mmol/L', 'mmol/L (urea)', 1), option('mg/dL', 'mg/dL (BUN)', 1 / 2.801)];
export const CALCIUM = [option('mg/dL', 'mg/dL', 1), option('mmol/L', 'mmol/L', 4.008)];
export const PHOSPHATE = [option('mg/dL', 'mg/dL', 1), option('mmol/L', 'mmol/L', 3.097)];
export const ALBUMIN = [option('g/dL', 'g/dL', 1), option('g/L', 'g/L', 0.1)];
export const HEMOGLOBIN = [option('g/dL', 'g/dL', 1), option('g/L', 'g/L', 0.1)];
export const IRON = [option('ug/dL', 'µg/dL', 1), option('umol/L', 'µmol/L', 5.585)];
/** Blood gas partial pressures. Base: mmHg (1 kPa = 7.50062 mmHg). */
export const PRESSURE = [option('mmHg', 'mmHg', 1), option('kPa', 'kPa', 7.50062)];
/** Base: inches. */
export const HEIGHT_INCHES = [option('cm', 'cm', 1 / 2.54), option('in', 'in', 1)];

/**
 * A checked value back in the unit the user entered it in, for scores whose published tables
 * give their own cut-offs in SI units (e.g. bilirubin 34 µmol/L rather than 2 mg/dL × 17.1).
 */
export function asEntered(values: CalculatorValues, fieldId: string, units: readonly UnitOption[]) {
  const unit = units.find(u => u.value === values[unitKey(fieldId)]) ?? units[0];
  return { value: num(values, fieldId) / unit.factor, unit: unit.value };
}

/**
 * The cut-off to use for a value: the one published for the unit it was entered in, so a value
 * typed exactly at a cut-off is never missed by converting between units.
 */
export function atLeast(
  values: CalculatorValues,
  fieldId: string,
  units: readonly UnitOption[],
  cutoffs: Readonly<Record<string, number>>,
): boolean {
  const { value, unit } = asEntered(values, fieldId, units);
  return Math.round(value * 1e6) / 1e6 >= cutoffs[unit];
}
