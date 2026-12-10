import { num } from '@/calculators/form';
import type { CalculatorConfig, CalculatorValues, UnitOption } from '@/calculators/types';

/** Infusion time, converted to the base minutes. */
const TIME_UNITS: UnitOption[] = [
  { value: 'h', label: 'hours', factor: 60 },
  { value: 'min', label: 'min', factor: 1 },
];

export const gravityInfusionConfig: CalculatorConfig = {
  id: 'gravity-infusion',
  name: 'Gravity Infusion (Drop Rate) Calculator',
  description:
    'Drip rate in drops per minute for an infusion given by gravity, without a pump, from the volume, time and the giving set\'s drop factor.',
  category: 'pharmacology',
  fields: [
    {
      id: 'volume',
      type: 'number',
      label: 'Volume',
      min: 1,
      max: 5000,
      unit: 'mL',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'time',
      type: 'number',
      label: 'Infusion time',
      min: 1,
      max: 4320,
      units: TIME_UNITS,
      keyboardType: 'decimal-pad',
    },
    {
      id: 'dropFactor',
      type: 'number',
      label: 'Drop factor',
      min: 5,
      max: 100,
      unit: 'drops/mL',
      hint: 'Printed on the giving set: usually 10, 15 or 20 (macrodrip), or 60 (microdrip).',
      keyboardType: 'number-pad',
    },
  ],
  calculate: (values: CalculatorValues) => {
    const volume = num(values, 'volume');
    const minutes = num(values, 'time');
    const dropFactor = num(values, 'dropFactor');

    const dropsPerMinute = (volume * dropFactor) / minutes;
    const mlPerHour = (volume / minutes) * 60;

    return {
      // A fraction of a drop can't be counted, so the rate is rounded to whole drops.
      result: Math.round(dropsPerMinute),
      interpretation:
        `Exact rate: ${dropsPerMinute.toFixed(1)} drops/min (${Number(mlPerHour.toPrecision(3))} mL/h).\n` +
        'Count the drops for a full minute when setting the rate, and recheck it regularly: gravity flow changes with position and bag height.',
    };
  },
  formula: 'Drops per minute = volume (mL) × drop factor (drops/mL) ÷ time (minutes)\n\nRounded to the nearest whole drop.',
  references: [
    'Ernstmeyer K, Christman E, editors. Nursing Skills [Internet]. Eau Claire (WI): Chippewa Valley Technical College; 2021. Chapter 5, Math Calculations (5.14, IV infusion by gravity).',
    'Royal College of Nursing. Safety in numbers: flow rate and IV drugs. https://www.rcn.org.uk/clinical-topics/safety-in-numbers/flow-rate-and-iv-drugs',
  ],
  resultUnit: 'drops/min',
};

export default gravityInfusionConfig;
