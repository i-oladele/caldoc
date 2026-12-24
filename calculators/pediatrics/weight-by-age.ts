import { measured, AGE_MONTHS, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const weightByAgeConfig: CalculatorConfig = {
  id: 'weight-by-age',
  name: 'Estimated Weight by Age',
  description: 'Weight of a child who cannot be weighed, from age (APLS).',
  category: 'pediatrics',
  fields: [measured('age', 'Age', AGE_MONTHS, 1, 155, { hint: 'From 1 month to 12 years.' })],
  calculate: v => {
    const months = num(v, 'age');
    const years = Math.floor(round(months / 12, 6));
    const weight = months < 12 ? 0.5 * months + 4 : years <= 5 ? 2 * years + 8 : 3 * years + 7;
    return {
      result: round(weight, 1),
      headline: `About ${show(weight, 1)} kg`,
      interpretation:
        'Use only when the child cannot be weighed, and weigh as soon as possible.\n\n' +
        'These formulas come from UK children. They overestimate the weight of thin or malnourished children, so check that the figure looks right, or use a length-based tape.',
    };
  },
  formula: 'Under 1 year: 0.5 × age in months + 4\n1 to 5 years: 2 × age in years + 8\n6 to 12 years: 3 × age in years + 7\n\nAge in completed years.',
  references: [
    'Samuels M, Wieteska S, editors. Advanced paediatric life support: a practical approach to emergencies. 6th ed. Chichester: Wiley-Blackwell; 2016.',
    'Luscombe M, Owens B. Weight estimation in resuscitation: is the current formula still valid? Arch Dis Child. 2007;92(5):412-415.',
  ],
  resultUnit: 'kg',
};

export default weightByAgeConfig;
