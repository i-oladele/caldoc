import { measured, check, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig, UnitOption } from '@/calculators/types';

const LENGTH: UnitOption[] = [
  { value: 'cm', label: 'cm', factor: 10 },
  { value: 'mm', label: 'mm', factor: 1 },
];

export const muacConfig: CalculatorConfig = {
  id: 'muac',
  name: 'MUAC (Acute Malnutrition)',
  description: 'Classifies malnutrition by mid-upper arm circumference, 6 to 59 months.',
  category: 'pediatrics',
  fields: [
    measured('muac', 'Mid-upper arm circumference', LENGTH, 50, 300, { hint: 'Left arm, midway between shoulder and elbow, for children aged 6 to 59 months.' }),
    check('oedema', 'Swelling of both feet', 'Nutritional oedema is severe acute malnutrition whatever the MUAC.'),
  ],
  calculate: v => {
    const mm = round(num(v, 'muac'), 6);
    const oedema = v.oedema === true;
    const severe = oedema || mm < 115;
    const moderate = !severe && mm < 125;
    return {
      result: round(mm / 10, 1),
      headline: severe
        ? `Severe acute malnutrition${oedema && mm >= 115 ? ' (oedema)' : ''}`
        : moderate
          ? 'Moderate acute malnutrition'
          : 'No acute malnutrition by MUAC',
      interpretation: severe
        ? 'Do an appetite test and look for medical complications.\n• Complications, poor appetite or severe oedema: admit for inpatient care.\n• Alert, eating well and no complications: outpatient care with ready-to-use therapeutic food.'
        : moderate
          ? 'Give feeding advice and supplementary food where a programme exists, treat illness, and review.'
          : 'Weight-for-height can still show wasting in some children with a normal MUAC. Check it if you are concerned.',
      status: severe ? 'danger' : moderate ? 'warning' : 'success',
    };
  },
  formula: 'Ages 6 to 59 months:\n• Below 11.5 cm, or oedema of both feet: severe acute malnutrition\n• 11.5 to below 12.5 cm: moderate acute malnutrition\n• 12.5 cm or more: normal',
  references: [
    'World Health Organization, UNICEF. WHO child growth standards and the identification of severe acute malnutrition in infants and children. Geneva: WHO; 2009.',
    'World Health Organization. Guideline: updates on the management of severe acute malnutrition in infants and children. Geneva: WHO; 2013.',
  ],
  resultUnit: 'cm',
};

export default muacConfig;
