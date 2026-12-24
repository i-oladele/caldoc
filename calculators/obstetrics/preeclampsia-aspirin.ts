import { check } from '@/calculators/fields';
import type { CalculatorConfig } from '@/calculators/types';

const HIGH = [
  check('previousHypertension', 'Hypertensive disease in a previous pregnancy'),
  check('kidney', 'Chronic kidney disease'),
  check('autoimmune', 'Autoimmune disease', 'Such as lupus or antiphospholipid syndrome.'),
  check('diabetes', 'Type 1 or type 2 diabetes'),
  check('hypertension', 'Chronic hypertension'),
];
const MODERATE = [
  check('firstPregnancy', 'First pregnancy'),
  check('age40', 'Age 40 or older'),
  check('interval', 'More than 10 years since the last pregnancy'),
  check('bmi35', 'BMI of 35 kg/m² or more at the first visit'),
  check('family', 'Family history of pre-eclampsia'),
  check('multiple', 'Multiple pregnancy'),
];

export const preeclampsiaAspirinConfig: CalculatorConfig = {
  id: 'preeclampsia-aspirin',
  name: 'Pre-eclampsia Risk (Aspirin)',
  description: 'Who should take low-dose aspirin in pregnancy (NICE).',
  category: 'obstetrics',
  fields: [...HIGH, ...MODERATE],
  calculate: v => {
    const high = HIGH.filter(field => v[field.id] === true).length;
    const moderate = MODERATE.filter(field => v[field.id] === true).length;
    const advise = high >= 1 || moderate >= 2;
    return {
      result: high + moderate,
      headline: advise ? 'Increased risk: advise aspirin' : 'Aspirin not indicated by these criteria',
      interpretation:
        `${high} high and ${moderate} moderate risk factor${moderate === 1 ? '' : 's'}.\n\n` +
        (advise
          ? 'Aspirin 75 to 150 mg once a day from 12 weeks until birth, unless contraindicated. It works best if started before 16 weeks.\n\n'
          : 'Measure blood pressure and test urine at every antenatal visit.\n\n') +
        'WHO also advises calcium 1.5 to 2 g a day in pregnancy where dietary calcium is low.',
      status: advise ? 'warning' : 'success',
    };
  },
  formula: `Advise aspirin with 1 or more high, or 2 or more moderate risk factors.\n\nHigh:\n${HIGH.map(field => `• ${field.label}`).join('\n')}\n\nModerate:\n${MODERATE.map(field => `• ${field.label}`).join('\n')}`,
  references: [
    'National Institute for Health and Care Excellence. Hypertension in pregnancy: diagnosis and management. NICE guideline NG133. London: NICE; 2019.',
    'World Health Organization. WHO recommendations for prevention and treatment of pre-eclampsia and eclampsia. Geneva: WHO; 2011.',
  ],
  resultUnit: 'risk factors',
};

export default preeclampsiaAspirinConfig;
