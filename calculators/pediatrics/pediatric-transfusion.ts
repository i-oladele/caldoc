import { number, measured, weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';
import { HEMOGLOBIN } from '@/calculators/units';

export const pediatricTransfusionConfig: CalculatorConfig = {
  id: 'pediatric-transfusion',
  name: 'Paediatric Transfusion Volume',
  description: 'Blood needed to raise a child’s haemoglobin to a target.',
  category: 'pediatrics',
  fields: [
    weightKg(1, 70),
    measured('hemoglobin', 'Current haemoglobin', HEMOGLOBIN, 1, 20),
    measured('target', 'Target haemoglobin', HEMOGLOBIN, 5, 20),
    number('donorHct', 'Haematocrit of the blood given', 25, 80, '%', {
      hint: 'About 60% for packed red cells and 35 to 40% for whole blood.',
      defaultValue: '60',
    }),
  ],
  validate: v =>
    num(v, 'target') <= num(v, 'hemoglobin') ? { target: 'The target must be higher than the current haemoglobin.' } : null,
  calculate: v => {
    const weight = num(v, 'weight');
    const volume = (weight * (num(v, 'target') - num(v, 'hemoglobin')) * 3) / (num(v, 'donorHct') / 100);
    const perKg = volume / weight;
    const large = perKg > 20;
    return {
      result: Math.round(volume),
      headline: `${show(volume)} mL (${show(perKg, 1)} mL/kg)`,
      interpretation:
        (large
          ? 'This is more than 20 mL/kg. Consider giving it in parts, with a haemoglobin check between them.\n\n'
          : '') +
        '• Usual rate: up to 5 mL/kg/hour, over no more than 4 hours. Faster only for active bleeding or shock.\n' +
        '• WHO advises 10 mL/kg packed cells or 20 mL/kg whole blood for severe anaemia in children.\n' +
        '• In severe malnutrition or heart failure give smaller volumes slowly (10 mL/kg over at least 3 hours) and watch for overload.',
      status: large ? 'warning' : 'success',
    };
  },
  formula: 'Volume (mL) = weight (kg) × rise in Hb (g/dL) × 3 ÷ haematocrit of the blood (as a fraction)',
  references: [
    'Davies P, Robertson S, Hegde S, Greenwood R, Massey E, Davis P. Calculating the required transfusion volume in children. Transfusion. 2007;47(2):212-216.',
    'World Health Organization. Pocket book of hospital care for children. 2nd ed. Geneva: WHO; 2013.',
  ],
  resultUnit: 'mL',
};

export default pediatricTransfusionConfig;
