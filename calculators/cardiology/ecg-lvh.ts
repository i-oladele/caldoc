import { number, SEX, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const ecgLvhConfig: CalculatorConfig = {
  id: 'ecg-lvh',
  name: 'ECG Criteria for LVH',
  description: 'Sokolow-Lyon and Cornell voltage for left ventricular hypertrophy.',
  category: 'cardiology',
  fields: [
    SEX,
    number('sv1', 'S wave in V1', 0, 80, 'mm', { hint: '1 mm is one small square (0.1 mV) at standard calibration.' }),
    number('rv56', 'R wave in V5 or V6, whichever is taller', 0, 80, 'mm'),
    number('ravl', 'R wave in aVL', 0, 60, 'mm'),
    number('sv3', 'S wave in V3', 0, 80, 'mm'),
  ],
  calculate: v => {
    const sokolow = round(num(v, 'sv1') + num(v, 'rv56'), 1);
    const cornell = round(num(v, 'ravl') + num(v, 'sv3'), 1);
    const limit = v.sex === 'male' ? 28 : 20;
    const sokolowMet = sokolow >= 35;
    const cornellMet = cornell > limit;
    const met = [sokolowMet && 'Sokolow-Lyon', cornellMet && 'Cornell'].filter(Boolean);
    return {
      result: sokolow,
      headline: met.length > 0 ? `LVH by ${met.join(' and ')} voltage` : 'Voltage criteria not met',
      interpretation:
        `• Sokolow-Lyon ${show(sokolow, 1)} mm (positive at 35 or more)\n• Cornell ${show(cornell, 1)} mm (positive above ${limit} in ${v.sex === 'male' ? 'men' : 'women'})\n\n` +
        'The ECG misses most cases of LVH, so a negative result does not exclude it. ST and T wave changes (strain) make it more likely.\n\n' +
        'Voltages are higher in many healthy Black adults, in the young and in athletes, and Sokolow-Lyon overcalls LVH in these groups. Confirm with echocardiography.',
      status: met.length > 0 ? 'warning' : 'success',
    };
  },
  formula: 'Sokolow-Lyon = S in V1 + the taller R in V5 or V6; positive at 35 mm or more\nCornell = R in aVL + S in V3; positive above 28 mm in men, 20 mm in women',
  references: [
    'Sokolow M, Lyon TP. The ventricular complex in left ventricular hypertrophy as obtained by unipolar precordial and limb leads. Am Heart J. 1949;37(2):161-186.',
    'Casale PN, Devereux RB, Alonso DR, Campo E, Kligfield P. Improved sex-specific criteria of left ventricular hypertrophy for clinical and computer interpretation of electrocardiograms: validation with autopsy findings. Circulation. 1987;75(3):565-572.',
  ],
  resultUnit: 'mm (Sokolow-Lyon)',
};

export default ecgLvhConfig;
