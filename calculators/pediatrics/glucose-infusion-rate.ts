import { number, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const glucoseInfusionRateConfig: CalculatorConfig = {
  id: 'glucose-infusion-rate',
  name: 'Glucose Infusion Rate',
  description: 'Glucose delivered to a newborn or child, in mg/kg/min.',
  category: 'pediatrics',
  fields: [
    number('weight', 'Weight', 0.4, 100, 'kg'),
    number('rate', 'Infusion rate', 0.1, 500, 'mL/hour'),
    number('concentration', 'Glucose strength', 1, 50, '%', { hint: 'For example 10 for 10% dextrose.', defaultValue: '10' }),
  ],
  calculate: v => {
    const concentration = num(v, 'concentration');
    const rate = (num(v, 'rate') * concentration) / (6 * num(v, 'weight'));
    const band =
      rate < 4
        ? ['Below the usual newborn requirement', 'Newborns usually need 4 to 8 mg/kg/min. Check blood glucose and increase if it is low.', 'warning']
        : rate <= 8
          ? ['Usual newborn range (4 to 8 mg/kg/min)', 'Adjust by 1 to 2 mg/kg/min according to blood glucose.', 'success']
          : rate <= 12
            ? ['Above the usual starting range', 'May be needed for persistent hypoglycaemia or growth on parenteral nutrition. Watch for hyperglycaemia.', 'warning']
            : ['High: above 12 mg/kg/min', 'A continuing need for this much suggests hyperinsulinism: investigate. Hyperglycaemia is likely otherwise.', 'danger'];
    return {
      result: round(rate, 1),
      headline: band[0],
      interpretation: band[1] + (concentration > 12.5 ? '\n\nStrengths above 12.5% need a central line.' : ''),
      status: band[2] as CalculationStatus,
    };
  },
  formula: 'mg/kg/min = rate (mL/hour) × glucose (%) ÷ (6 × weight in kg)',
  references: [
    'Adamkin DH; Committee on Fetus and Newborn. Postnatal glucose homeostasis in late-preterm and term infants. Pediatrics. 2011;127(3):575-579.',
    'Thornton PS, Stanley CA, De Leon DD, et al. Recommendations from the Pediatric Endocrine Society for evaluation and management of persistent hypoglycemia in neonates, infants, and children. J Pediatr. 2015;167(2):238-245.',
  ],
  resultUnit: 'mg/kg/min',
};

export default glucoseInfusionRateConfig;
