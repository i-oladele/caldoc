import { number, measured, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig, UnitOption } from '@/calculators/types';

/** Base: mg/mL. 1% is 1 g in 100 mL. */
const STRENGTH: UnitOption[] = [
  { value: 'mg/mL', label: 'mg/mL', factor: 1 },
  { value: '%', label: '%', factor: 10 },
  { value: 'ug/mL', label: 'µg/mL', factor: 0.001 },
];

export const dilutionConfig: CalculatorConfig = {
  id: 'dilution',
  name: 'Dilution (C1V1 = C2V2)',
  description: 'How much stock and diluent to mix for a weaker solution.',
  category: 'pharmacology',
  fields: [
    measured('stock', 'Strength you have', STRENGTH, 0.000001, 1000),
    measured('wanted', 'Strength you want', STRENGTH, 0.000001, 1000),
    number('volume', 'Volume you want', 0.1, 10000, 'mL'),
  ],
  validate: v => (num(v, 'wanted') > num(v, 'stock') ? { wanted: 'This is stronger than the stock, so it cannot be made by dilution.' } : null),
  calculate: v => {
    const volume = num(v, 'volume');
    const stock = (num(v, 'wanted') * volume) / num(v, 'stock');
    const small = stock < 0.1;
    return {
      result: round(stock, 2),
      headline: `${show(stock, 2)} mL of stock + ${show(volume - stock, 2)} mL of diluent`,
      interpretation:
        (small ? 'This stock volume is too small to measure accurately. Dilute in two steps.\n\n' : '') +
        `The final solution holds ${show(num(v, 'wanted') * volume, 2)} mg in ${show(volume, 1)} mL.\n\n` +
        'For example, 50% glucose to 10%: 1 part 50% glucose and 4 parts water for injections. Check that the diluent is right for the medicine, mix well, and label with name, strength, date and time.',
      status: small ? 'warning' : 'success',
    };
  },
  formula: 'Stock volume = strength wanted × final volume ÷ stock strength\nDiluent = final volume − stock volume\n\n1% = 10 mg/mL; 1 in 1000 = 1 mg/mL',
  references: [
    'Rees JA, Smith I, Watson J, editors. Introduction to pharmaceutical calculations. 4th ed. London: Pharmaceutical Press; 2015.',
  ],
  resultUnit: 'mL of stock',
};

export default dilutionConfig;
