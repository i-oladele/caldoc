import { number, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const estimatedAverageGlucoseConfig: CalculatorConfig = {
  id: 'estimated-average-glucose',
  name: 'Estimated Average Glucose (HbA1c)',
  description: 'Converts HbA1c to an average blood glucose.',
  category: 'metabolism',
  fields: [number('hba1c', 'HbA1c', 4, 20, '%')],
  calculate: v => {
    const hba1c = num(v, 'hba1c');
    const mgdl = 28.7 * hba1c - 46.7;
    const mmol = 1.59 * hba1c - 2.59;
    const [label, status]: [string, CalculationStatus] =
      hba1c >= 6.5 ? ['diabetes range', 'warning'] : hba1c >= 5.7 ? ['prediabetes range', 'warning'] : ['normal range', 'success'];
    return {
      result: round(mgdl),
      headline: `${show(mgdl)} mg/dL or ${show(mmol, 1)} mmol/L: ${label}`,
      interpretation:
        `${show((hba1c - 2.15) * 10.929)} mmol/mol in IFCC units. Reflects the last 2 to 3 months. For most adults with diabetes, aim for below 7%.\n\n` +
        'Can be falsely low in sickle cell disease (SS, SC), haemolysis, recent bleeding or transfusion, pregnancy and dialysis, and falsely high in iron deficiency. HbA1c is unreliable in SS and SC disease: use glucose readings instead. In carriers (AS), use a method that sickle haemoglobin does not affect.',
      status,
    };
  },
  formula: 'Average glucose (mg/dL) = 28.7 × HbA1c (%) − 46.7\nAverage glucose (mmol/L) = 1.59 × HbA1c (%) − 2.59',
  references: [
    'Nathan DM, Kuenen J, Borg R, et al. Translating the A1C assay into estimated average glucose values. Diabetes Care. 2008;31(8):1473-1478.',
  ],
  resultUnit: 'mg/dL',
};

export default estimatedAverageGlucoseConfig;
