import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig, CalculatorValues, UnitOption } from '@/calculators/types';

/** Dose units, converted to the base mg/kg/min. Most vasoactive drugs are prescribed in µg/kg/min. */
const DOSE_UNITS: UnitOption[] = [
  { value: 'mcg/kg/min', label: 'µg/kg/min', factor: 0.001 },
  { value: 'mg/kg/min', label: 'mg/kg/min', factor: 1 },
  { value: 'mcg/kg/h', label: 'µg/kg/h', factor: 0.001 / 60 },
  { value: 'mg/kg/h', label: 'mg/kg/h', factor: 1 / 60 },
];

/** Concentration units, converted to the base mg/mL. */
const CONCENTRATION_UNITS: UnitOption[] = [
  { value: 'mg/mL', label: 'mg/mL', factor: 1 },
  { value: 'mcg/mL', label: 'µg/mL', factor: 0.001 },
];

/** Rates outside this range are flagged for a second look: they usually mean a unit mix-up. */
const HIGH_RATE_ML_H = 200;
const LOW_RATE_ML_H = 0.1;

export const infusionRateConfig: CalculatorConfig = {
  id: 'infusion-rate',
  name: 'Weight-Based Drug Infusion Calculator',
  description:
    'Pump rate (mL/h) for a continuous weight-based infusion from the prescribed dose, patient weight and drug concentration. For drugs dosed by mass (µg or mg).',
  category: 'pharmacology',
  fields: [
    {
      id: 'dose',
      type: 'number',
      label: 'Prescribed dose',
      min: 0.00001,
      max: 10,
      units: DOSE_UNITS,
      keyboardType: 'decimal-pad',
    },
    {
      id: 'weight',
      type: 'number',
      label: 'Weight',
      min: 0.3,
      max: 300,
      unit: 'kg',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'concentration',
      type: 'number',
      label: 'Concentration in the syringe or bag',
      min: 0.0001,
      max: 1000,
      units: CONCENTRATION_UNITS,
      hint: 'Total drug divided by total volume, e.g. 4 mg in 50 mL is 0.08 mg/mL (80 µg/mL).',
      keyboardType: 'decimal-pad',
    },
  ],
  calculate: (values: CalculatorValues) => {
    const doseMgPerKgPerMin = num(values, 'dose');
    const weight = num(values, 'weight');
    const concentrationMgPerMl = num(values, 'concentration');

    const mgPerHour = doseMgPerKgPerMin * weight * 60;
    const rate = mgPerHour / concentrationMgPerMl;

    let status: CalculationStatus = 'success';
    let check = '';
    if (rate > HIGH_RATE_ML_H) {
      status = 'warning';
      check = 'This rate is unusually high for a continuous drug infusion. Check the dose and concentration units.\n\n';
    } else if (rate < LOW_RATE_ML_H) {
      status = 'warning';
      check = "This rate is very low. Check the units, and that it is within your pump's range.\n\n";
    }

    const delivered = mgPerHour < 1 ? `${Number((mgPerHour * 1000).toPrecision(3))} µg/h` : `${Number(mgPerHour.toPrecision(3))} mg/h`;

    return {
      result: Math.round(rate * 10) / 10,
      status,
      interpretation: `${check}Delivers ${delivered} of drug.\nCheck the rate against your local infusion guideline before starting.`,
    };
  },
  formula:
    'Rate (mL/h) = dose (mg/kg/min) × weight (kg) × 60 ÷ concentration (mg/mL)\n\n' +
    'Doses in µg are divided by 1000 and doses per hour by 60 first, so dose and concentration are in the same units.',
  references: [
    'Ernstmeyer K, Christman E, editors. Nursing Skills [Internet]. Eau Claire (WI): Chippewa Valley Technical College; 2021. Chapter 5, Math Calculations.',
    'Royal College of Nursing. Safety in numbers: flow rate and IV drugs. https://www.rcn.org.uk/clinical-topics/safety-in-numbers/flow-rate-and-iv-drugs',
  ],
  resultUnit: 'mL/h',
};

export default infusionRateConfig;
