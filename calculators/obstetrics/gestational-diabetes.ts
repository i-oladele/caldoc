import { measured } from '@/calculators/fields';
import { has } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';
import { GLUCOSE, atLeast } from '@/calculators/units';

const FASTING = { 'mmol/L': 5.1, 'mg/dL': 92 };
const ONE_HOUR = { 'mmol/L': 10, 'mg/dL': 180 };
const TWO_HOUR = { 'mmol/L': 8.5, 'mg/dL': 153 };

export const gestationalDiabetesConfig: CalculatorConfig = {
  id: 'gestational-diabetes',
  name: 'Gestational Diabetes (75 g OGTT)',
  description: 'Reads a glucose tolerance test in pregnancy by the WHO 2013 criteria.',
  category: 'obstetrics',
  fields: [
    measured('fasting', 'Fasting glucose', GLUCOSE, 20, 700, { hint: 'Venous plasma, in pregnancy.' }),
    measured('oneHour', 'Glucose at 1 hour', GLUCOSE, 20, 1000, { required: false, hint: 'Optional.' }),
    measured('twoHour', 'Glucose at 2 hours', GLUCOSE, 20, 1000, { required: false, hint: 'Optional.' }),
  ],
  calculate: v => {
    const diabetes =
      atLeast(v, 'fasting', GLUCOSE, { 'mmol/L': 7, 'mg/dL': 126 }) ||
      (has(v, 'twoHour') && atLeast(v, 'twoHour', GLUCOSE, { 'mmol/L': 11.1, 'mg/dL': 200 }));
    const raised = [
      atLeast(v, 'fasting', GLUCOSE, FASTING) && 'fasting',
      has(v, 'oneHour') && atLeast(v, 'oneHour', GLUCOSE, ONE_HOUR) && '1 hour',
      has(v, 'twoHour') && atLeast(v, 'twoHour', GLUCOSE, TWO_HOUR) && '2 hours',
    ].filter(Boolean);
    const complete = has(v, 'oneHour') && has(v, 'twoHour');
    return {
      result: raised.length,
      headline: diabetes ? 'Diabetes in pregnancy' : raised.length > 0 ? 'Gestational diabetes' : complete ? 'Normal test' : 'Not raised so far: test incomplete',
      interpretation:
        (raised.length > 0 ? `At or above the cut-off: ${raised.join(', ')}. One raised value is enough.\n\n` : '') +
        (diabetes
          ? 'In the range for diabetes outside pregnancy. Start treatment now, check HbA1c, eyes and kidneys, and refer to a specialist clinic.'
          : raised.length > 0
            ? 'Start diet and activity advice with home glucose testing, and add metformin or insulin if targets are missed. Test again 6 to 12 weeks after birth.'
            : complete
              ? 'No gestational diabetes on this test.'
              : 'The 1-hour and 2-hour values are needed before gestational diabetes can be excluded.'),
      status: diabetes ? 'danger' : raised.length > 0 || !complete ? 'warning' : 'success',
    };
  },
  formula:
    'Gestational diabetes: one or more of\n• Fasting 5.1 to 6.9 mmol/L (92 to 125 mg/dL)\n• 1 hour 10.0 mmol/L (180 mg/dL) or more\n• 2 hours 8.5 to 11.0 mmol/L (153 to 199 mg/dL)\n\nDiabetes in pregnancy: fasting 7.0 mmol/L (126 mg/dL) or more, or 2 hours 11.1 mmol/L (200 mg/dL) or more',
  references: [
    'World Health Organization. Diagnostic criteria and classification of hyperglycaemia first detected in pregnancy. Geneva: WHO; 2013.',
  ],
  resultUnit: 'raised values',
};

export default gestationalDiabetesConfig;
