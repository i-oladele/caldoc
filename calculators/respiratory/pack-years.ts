import { number, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const packYearsConfig: CalculatorConfig = {
  id: 'pack-years',
  name: 'Pack-Years',
  description: 'Lifetime exposure to cigarettes.',
  category: 'respiratory',
  fields: [
    number('cigarettes', 'Cigarettes a day', 0.1, 150, '', { hint: 'Average over the years smoked.' }),
    number('years', 'Years smoked', 0.1, 80, 'years'),
  ],
  calculate: v => {
    const packYears = round((num(v, 'cigarettes') / 20) * num(v, 'years'), 1);
    return {
      result: packYears,
      headline: packYears >= 20 ? 'Heavy exposure: 20 pack-years or more' : packYears >= 10 ? 'Significant exposure' : 'Lower exposure, but no level is safe',
      interpretation:
        (packYears >= 10 ? 'COPD is more likely above 10 pack-years: offer spirometry if there is cough, sputum or breathlessness.\n\n' : '') +
        (packYears >= 20 ? 'Some countries offer yearly low-dose CT for lung cancer from age 50 at this level.\n\n' : '') +
        'Offer help to stop at every visit. Ask as well about shisha, snuff and cooking with wood or charcoal, which this figure does not count.',
      status: packYears >= 20 ? 'danger' : packYears >= 10 ? 'warning' : 'success',
    };
  },
  formula: 'Pack-years = (cigarettes a day ÷ 20) × years smoked',
  references: [
    'US Preventive Services Task Force. Screening for lung cancer: US Preventive Services Task Force recommendation statement. JAMA. 2021;325(10):962-970.',
  ],
  resultUnit: 'pack-years',
};

export default packYearsConfig;
