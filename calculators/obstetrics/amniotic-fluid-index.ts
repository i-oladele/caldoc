import { number, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const amnioticFluidIndexConfig: CalculatorConfig = {
  id: 'amniotic-fluid-index',
  name: 'Amniotic Fluid Index',
  description: 'Sum of the deepest fluid pocket in each quarter of the uterus.',
  category: 'obstetrics',
  fields: [
    number('q1', 'Right upper quadrant', 0, 25, 'cm', { hint: 'Deepest vertical pocket free of cord and limbs.' }),
    number('q2', 'Left upper quadrant', 0, 25, 'cm'),
    number('q3', 'Right lower quadrant', 0, 25, 'cm'),
    number('q4', 'Left lower quadrant', 0, 25, 'cm'),
  ],
  calculate: v => {
    const index = round(num(v, 'q1') + num(v, 'q2') + num(v, 'q3') + num(v, 'q4'), 1);
    const band: [string, string, CalculationStatus] =
      index <= 5
        ? ['Oligohydramnios', 'Look for ruptured membranes, growth restriction, fetal kidney anomalies and post-term pregnancy. Assess fetal wellbeing.', 'danger']
        : index < 24
          ? ['Normal', 'Usual range is above 5 and below 24 cm. Between 5 and 8 cm is sometimes called borderline.', 'success']
          : ['Polyhydramnios', 'Look for diabetes, fetal anomalies, multiple pregnancy, fetal anaemia and infection. Prepare for cord prolapse and bleeding after birth.', 'warning'];
    return { result: index, headline: band[0], interpretation: band[1], status: band[2] };
  },
  formula: 'AFI = sum of the deepest vertical pocket in the four quadrants (cm)\n\n5 cm or less: oligohydramnios\n24 cm or more: polyhydramnios',
  references: [
    'Phelan JP, Smith CV, Broussard P, Small M. Amniotic fluid volume assessment with the four-quadrant technique at 36-42 weeks’ gestation. J Reprod Med. 1987;32(7):540-542.',
    'Dashe JS, Pressman EK, Hibbard JU. SMFM Consult Series #46: evaluation and management of polyhydramnios. Am J Obstet Gynecol. 2018;219(4):B2-B8.',
  ],
  resultUnit: 'cm',
};

export default amnioticFluidIndexConfig;
