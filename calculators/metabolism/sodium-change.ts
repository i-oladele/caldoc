import { bodyWater, PATIENT } from '@/calculators/body-water';
import { number, choice, weightKg, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const sodiumChangeConfig: CalculatorConfig = {
  id: 'sodium-change',
  name: 'Sodium Change per Litre (Adrogué-Madias)',
  description: 'How far one litre of IV fluid will move the serum sodium.',
  category: 'metabolism',
  fields: [
    PATIENT,
    weightKg(3, 250),
    number('sodium', 'Serum sodium', 90, 200, 'mmol/L'),
    choice('fluid', 'Fluid', [
      ['3% saline (513 mmol/L)', '513'],
      ['0.9% saline (154 mmol/L)', '154'],
      ['Ringer’s lactate (130 mmol/L)', '130'],
      ['0.45% saline (77 mmol/L)', '77'],
      ['5% glucose (0 mmol/L)', '0'],
    ]),
  ],
  calculate: v => {
    const sodium = num(v, 'sodium');
    const change = (num(v, 'fluid') - sodium) / (bodyWater(v) + 1);
    const perMmol = Math.abs(1000 / change);
    const wrongWay = (sodium < 135 && change < 0) || (sodium > 145 && change > 0);
    return {
      result: round(change, 1),
      headline: `1 litre ${change >= 0 ? 'raises' : 'lowers'} sodium by about ${show(Math.abs(change), 1)} mmol/L`,
      interpretation:
        (wrongWay ? 'This fluid would move the sodium in the wrong direction.\n\n' : '') +
        `About ${show(perMmol)} mL changes sodium by 1 mmol/L.\n\n` +
        '• Chronic hyponatraemia: correct by no more than 8 mmol/L in 24 hours (6 with alcohol dependence, malnutrition, liver disease or low potassium). Faster correction can cause permanent brain damage.\n' +
        '• Fits or coma from low sodium: 100 to 150 mL of 3% saline over 10 to 20 minutes, repeated if needed, to raise it by 4 to 6 mmol/L.\n' +
        '• Chronic hypernatraemia: lower by no more than 10 mmol/L in 24 hours.\n\nThis is an estimate that ignores urine losses. Measure sodium every 2 to 4 hours.',
      status: 'warning',
    };
  },
  formula: 'Change per litre = (sodium in fluid − serum sodium) ÷ (total body water + 1)\n\nBody water = weight × 0.6 (children, men), 0.5 (women, men over 65) or 0.45 (women over 65)',
  references: [
    'Adrogué HJ, Madias NE. Hyponatremia. N Engl J Med. 2000;342(21):1581-1589.',
    'Verbalis JG, Goldsmith SR, Greenberg A, et al. Diagnosis, evaluation, and treatment of hyponatremia: expert panel recommendations. Am J Med. 2013;126(10 Suppl 1):S1-S42.',
  ],
  resultUnit: 'mmol/L per litre',
};

export default sodiumChangeConfig;
