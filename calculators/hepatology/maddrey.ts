import { number, measured, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';
import { BILIRUBIN } from '@/calculators/units';

export const maddreyConfig: CalculatorConfig = {
  id: 'maddrey',
  name: 'Maddrey Discriminant Function',
  description: 'Severity of alcoholic hepatitis and who may need steroids.',
  category: 'hepatology',
  fields: [
    number('pt', 'Prothrombin time', 8, 150, 'seconds'),
    number('control', 'Control prothrombin time', 8, 20, 'seconds', { hint: 'Your laboratory’s control or mid-normal value.' }),
    measured('bilirubin', 'Total bilirubin', BILIRUBIN, 0.1, 70),
  ],
  calculate: v => {
    const score = round(4.6 * (num(v, 'pt') - num(v, 'control')) + num(v, 'bilirubin'), 1);
    const severe = score >= 32;
    return {
      result: score,
      headline: severe ? 'Severe alcoholic hepatitis' : 'Not severe',
      interpretation: severe
        ? 'Without treatment, about 30 to 50% die within a month. Consider prednisolone 40 mg a day, once infection and gastrointestinal bleeding are excluded or controlled and hepatitis B is checked. Work out the Lille score at 7 days and stop if there is no response.\n\nGive good nutrition, thiamine and help to stop drinking.'
        : 'Steroids are not indicated. Give nutrition, thiamine and help to stop drinking, and repeat if the patient gets worse.',
      status: severe ? 'danger' : 'success',
    };
  },
  formula: '4.6 × (patient’s PT − control PT in seconds) + bilirubin (mg/dL)\n\n32 or more: severe',
  references: [
    'Maddrey WC, Boitnott JK, Bedine MS, et al. Corticosteroid therapy of alcoholic hepatitis. Gastroenterology. 1978;75(2):193-199.',
    'Crabb DW, Im GY, Szabo G, Mellinger JL, Lucey MR. Diagnosis and treatment of alcohol-associated liver diseases: 2019 practice guidance from the American Association for the Study of Liver Diseases. Hepatology. 2020;71(1):306-333.',
  ],
  resultUnit: 'points',
};

export default maddreyConfig;
