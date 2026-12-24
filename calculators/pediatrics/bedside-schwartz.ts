import { number, measured, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';
import { CREATININE } from '@/calculators/units';

export const bedsideSchwartzConfig: CalculatorConfig = {
  id: 'bedside-schwartz',
  name: 'Bedside Schwartz eGFR',
  description: 'Kidney function in children from height and creatinine.',
  category: 'pediatrics',
  fields: [
    number('height', 'Height', 45, 200, 'cm', { hint: 'For ages 1 to 16 years.' }),
    measured('creatinine', 'Serum creatinine', CREATININE, 0.1, 20),
  ],
  calculate: v => {
    const egfr = (0.413 * num(v, 'height')) / num(v, 'creatinine');
    const [stage, status]: [string, CalculationStatus] =
      egfr >= 90
        ? ['G1: normal or high', 'success']
        : egfr >= 60
          ? ['G2: mildly reduced', 'success']
          : egfr >= 45
            ? ['G3a: mildly to moderately reduced', 'warning']
            : egfr >= 30
              ? ['G3b: moderately to severely reduced', 'warning']
              : egfr >= 15
                ? ['G4: severely reduced', 'danger']
                : ['G5: kidney failure', 'danger'];
    return {
      result: round(egfr),
      headline: stage,
      interpretation:
        'Chronic kidney disease needs changes lasting more than 3 months. Stages apply from 2 years of age.\n\n' +
        '• Not valid in acute kidney injury, when creatinine is changing.\n• Needs an enzymatic (IDMS-traceable) creatinine.\n• Overestimates kidney function in children with little muscle, such as in malnutrition.',
      status,
    };
  },
  formula: 'eGFR = 0.413 × height (cm) ÷ creatinine (mg/dL)',
  references: [
    'Schwartz GJ, Muñoz A, Schneider MF, et al. New equations to estimate GFR in children with CKD. J Am Soc Nephrol. 2009;20(3):629-637.',
  ],
  resultUnit: 'mL/min/1.73 m²',
};

export default bedsideSchwartzConfig;
