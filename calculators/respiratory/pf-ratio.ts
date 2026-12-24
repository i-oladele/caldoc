import { number, measured, check, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';
import { PRESSURE } from '@/calculators/units';

export const pfRatioConfig: CalculatorConfig = {
  id: 'pf-ratio',
  name: 'P/F Ratio (ARDS)',
  description: 'Severity of hypoxaemia from PaO₂ and inspired oxygen.',
  category: 'respiratory',
  fields: [
    measured('pao2', 'PaO₂', PRESSURE, 20, 700),
    number('fio2', 'FiO₂', 21, 100, '%', { hint: 'Room air is 21%.' }),
    check('peep', 'PEEP or CPAP of 5 cmH₂O or more'),
  ],
  calculate: v => {
    const ratio = round(num(v, 'pao2') / (num(v, 'fio2') / 100), 1);
    const [grade, status]: [string, CalculationStatus] =
      ratio <= 100 ? ['Severe', 'danger'] : ratio <= 200 ? ['Moderate', 'danger'] : ratio <= 300 ? ['Mild', 'warning'] : ['Above 300: not in the ARDS range', 'success'];
    return {
      result: Math.round(ratio),
      headline: ratio > 300 ? grade : `${grade} hypoxaemia`,
      interpretation:
        `${show(ratio)} mmHg (${show(ratio / 7.50062, 1)} kPa).\n\n` +
        (ratio > 300
          ? 'Usual value on room air is above 400.'
          : 'ARDS also needs onset within a week of a known cause, opacities on both sides of the chest, and no better explanation such as heart failure or fluid overload' +
            (v.peep === true ? '.' : ', and PEEP or CPAP of 5 cmH₂O or more, which is not recorded here.')) +
        (ratio <= 300 ? '\n\nIn ventilated patients use 6 mL/kg predicted body weight and keep plateau pressure below 30 cmH₂O. Prone the patient if the ratio stays below 150.' : ''),
      status,
    };
  },
  formula: 'P/F = PaO₂ (mmHg) ÷ FiO₂ (as a fraction)\n\nBerlin definition, with PEEP or CPAP of 5 cmH₂O or more:\n• Mild: 201 to 300\n• Moderate: 101 to 200\n• Severe: 100 or less',
  references: [
    'ARDS Definition Task Force; Ranieri VM, Rubenfeld GD, Thompson BT, et al. Acute respiratory distress syndrome: the Berlin definition. JAMA. 2012;307(23):2526-2533.',
  ],
  resultUnit: 'mmHg',
};

export default pfRatioConfig;
