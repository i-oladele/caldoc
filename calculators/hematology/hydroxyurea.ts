import { choice, check, weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const hydroxyureaConfig: CalculatorConfig = {
  id: 'hydroxyurea',
  name: 'Hydroxyurea Dose (Sickle Cell)',
  description: 'Starting and maximum daily dose in sickle cell disease.',
  category: 'hematology',
  fields: [
    weightKg(5, 150),
    choice('group', 'Patient', [['Child', 'child'], ['Adult', 'adult']]),
    check('renal', 'Chronic kidney disease (creatinine clearance below 60 mL/min)'),
  ],
  calculate: v => {
    const weight = num(v, 'weight');
    const perKg = v.renal === true ? 7.5 : v.group === 'child' ? 20 : 15;
    const dose = weight * perKg;
    return {
      result: Math.round(dose),
      headline: `Start at about ${show(dose)} mg once a day (${perKg} mg/kg)`,
      interpretation:
        `Maximum: ${show(weight * 35)} mg a day (35 mg/kg). Round to the capsules you have; 500 mg capsules can be given in different numbers on alternate days.\n\n` +
        '• Before starting: full blood count, reticulocytes, kidney and liver tests, HbF, and a pregnancy test.\n' +
        '• Check the blood count every 4 weeks while adjusting, then every 2 to 3 months.\n' +
        '• If counts allow, increase by 5 mg/kg/day every 8 weeks, aiming for neutrophils of 2 to 4 × 10⁹/L.\n' +
        '• Stop and recheck weekly if neutrophils fall below 1.25 or platelets below 80 × 10⁹/L; restart at a dose 5 mg/kg/day lower.\n' +
        '• Give it 6 months at the highest tolerated dose before deciding it does not work.\n• Advise contraception. Usually avoided in pregnancy.\n\n' +
        'In the SPRING trial of Nigerian children at high risk of stroke, stroke rates were similar at 10 and 20 mg/kg/day, but hospital admissions were more frequent at the lower dose.',
    };
  },
  formula: 'Starting dose:\n• Children: 20 mg/kg/day\n• Adults: 15 mg/kg/day\n• Chronic kidney disease: 5 to 10 mg/kg/day (7.5 used here)\n\nMaximum: 35 mg/kg/day',
  references: [
    'Yawn BP, Buchanan GR, Afenyi-Annan AN, et al. Management of sickle cell disease: summary of the 2014 evidence-based report by expert panel members. JAMA. 2014;312(10):1033-1048.',
    'Abdullahi SU, Jibir BW, Bello-Manga H, et al. Hydroxyurea for primary stroke prevention in children with sickle cell anaemia in Nigeria (SPRING): a double-blind, multicentre, randomised, phase 3 trial. Lancet Haematol. 2022;9(1):e26-e37.',
  ],
  resultUnit: 'mg/day',
};

export default hydroxyureaConfig;
