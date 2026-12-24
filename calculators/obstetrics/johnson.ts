import { number, choice, check } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const johnsonConfig: CalculatorConfig = {
  id: 'johnson',
  name: 'Johnson’s Formula (Fetal Weight)',
  description: 'Estimates fetal weight from the symphysio-fundal height.',
  category: 'obstetrics',
  fields: [
    number('fundalHeight', 'Symphysio-fundal height', 20, 60, 'cm'),
    choice('station', 'Fetal head', [['Above the spines', '13'], ['At the spines', '12'], ['Below the spines', '11']]),
    check('over90', 'Mother weighs more than 90 kg', 'Takes 1 cm off the fundal height.'),
  ],
  calculate: v => {
    const weight = 155 * (num(v, 'fundalHeight') - (v.over90 === true ? 1 : 0) - num(v, 'station'));
    const [label, status]: [string, CalculationStatus] =
      weight < 2500 ? ['Low: under 2500 g', 'warning'] : weight >= 4000 ? ['Large: 4000 g or more', 'warning'] : ['Usual range at term', 'success'];
    return {
      result: Math.round(weight),
      headline: label,
      interpretation:
        'A clinical estimate for use at term when ultrasound is not available. Errors of 10% or more either way are common.\n\n' +
        'Not reliable with twins, too much or too little fluid, fibroids, a non-cephalic presentation or ruptured membranes.',
      status,
    };
  },
  formula: 'Weight (g) = 155 × (fundal height in cm − K)\n\nK = 13 above the ischial spines, 12 at the spines, 11 below them. Subtract 1 cm from the fundal height if the mother weighs more than 90 kg.',
  references: [
    'Johnson RW, Toshach CE. Estimation of fetal weight using longitudinal mensuration. Am J Obstet Gynecol. 1954;68(3):891-896.',
    'Torloni MR, Sass N, Sato JL, et al. Clinical formulas, mother’s opinion and ultrasound in predicting birth weight. Sao Paulo Med J. 2008;126(3):145-149.',
  ],
  resultUnit: 'g',
};

export default johnsonConfig;
