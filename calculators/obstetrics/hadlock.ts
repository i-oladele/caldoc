import { measured, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig, UnitOption } from '@/calculators/types';

const LENGTH: UnitOption[] = [
  { value: 'mm', label: 'mm', factor: 0.1 },
  { value: 'cm', label: 'cm', factor: 1 },
];

export const hadlockConfig: CalculatorConfig = {
  id: 'hadlock',
  name: 'Hadlock Fetal Weight',
  description: 'Estimates fetal weight from four ultrasound measurements.',
  category: 'obstetrics',
  fields: [
    measured('bpd', 'Biparietal diameter (BPD)', LENGTH, 2, 12),
    measured('hc', 'Head circumference (HC)', LENGTH, 8, 40),
    measured('ac', 'Abdominal circumference (AC)', LENGTH, 6, 45),
    measured('fl', 'Femur length (FL)', LENGTH, 1, 9),
  ],
  calculate: v => {
    const [bpd, hc, ac, fl] = ['bpd', 'hc', 'ac', 'fl'].map(id => num(v, id));
    const weight = 10 ** (1.3596 - 0.00386 * ac * fl + 0.0064 * hc + 0.00061 * bpd * ac + 0.0424 * ac + 0.174 * fl);
    return {
      result: Math.round(weight),
      headline: `About ${show(weight / 1000, 2)} kg`,
      interpretation:
        `Two in three estimates fall within 7.5% of birth weight (${show(weight * 0.925)} to ${show(weight * 1.075)} g), and most within 15%.\n\n` +
        'Compare with a growth chart for the gestational age. Two scans at least 2 weeks apart are needed to judge growth.',
    };
  },
  formula: 'log₁₀ weight (g) = 1.3596 − 0.00386 × AC × FL + 0.0064 × HC + 0.00061 × BPD × AC + 0.0424 × AC + 0.174 × FL\n\nAll measurements in cm.',
  references: [
    'Hadlock FP, Harrist RB, Sharman RS, Deter RL, Park SK. Estimation of fetal weight with the use of head, body, and femur measurements: a prospective study. Am J Obstet Gynecol. 1985;151(3):333-337.',
  ],
  resultUnit: 'g',
};

export default hadlockConfig;
