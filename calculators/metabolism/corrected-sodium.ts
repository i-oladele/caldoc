import { number, measured, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';
import { GLUCOSE } from '@/calculators/units';

export const correctedSodiumConfig: CalculatorConfig = {
  id: 'corrected-sodium',
  name: 'Corrected Sodium (Hyperglycaemia)',
  description: 'What sodium would be if glucose were normal.',
  category: 'metabolism',
  fields: [number('sodium', 'Measured sodium', 90, 200, 'mmol/L'), measured('glucose', 'Glucose', GLUCOSE, 40, 2500)],
  calculate: v => {
    const excess = Math.max(0, num(v, 'glucose') - 100) / 100;
    const corrected = round(num(v, 'sodium') + 1.6 * excess, 1);
    const hillier = round(num(v, 'sodium') + 2.4 * excess, 1);
    return {
      result: corrected,
      headline: corrected < 135 ? 'Low even after correction' : corrected > 145 ? 'High: marked water loss' : 'Normal once corrected',
      interpretation:
        `Using 2.4 instead of 1.6 (closer at very high glucose): ${show(hillier, 1)} mmol/L.\n\n` +
        'In diabetic ketoacidosis and the hyperosmolar state, follow the corrected sodium. It should rise or stay steady as glucose falls; a falling value warns of cerebral oedema, above all in children.\n\n' +
        'Use the measured sodium, not this one, for the anion gap.',
      status: corrected < 135 || corrected > 145 ? 'warning' : 'success',
    };
  },
  formula: 'Corrected sodium = measured sodium + 1.6 × (glucose in mg/dL − 100) ÷ 100',
  references: [
    'Katz MA. Hyperglycemia-induced hyponatremia: calculation of expected serum sodium depression. N Engl J Med. 1973;289(16):843-844.',
    'Hillier TA, Abbott RD, Barrett EJ. Hyponatremia: evaluating the correction factor for hyperglycemia. Am J Med. 1999;106(4):399-403.',
  ],
  resultUnit: 'mmol/L',
};

export default correctedSodiumConfig;
