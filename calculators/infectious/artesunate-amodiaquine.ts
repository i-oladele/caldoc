import { number } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const artesunateAmodiaquineConfig: CalculatorConfig = {
  id: 'artesunate-amodiaquine',
  name: 'Artesunate-Amodiaquine Dose',
  description: 'Fixed-dose tablet by weight for uncomplicated malaria.',
  category: 'infectious',
  fields: [number('weight', 'Weight', 4.5, 200, 'kg')],
  calculate: v => {
    const weight = num(v, 'weight');
    const [tablets, strength] =
      weight < 9 ? [1, '25/67.5 mg'] : weight < 18 ? [1, '50/135 mg'] : weight < 36 ? [1, '100/270 mg'] : [2, '100/270 mg'];
    return {
      result: tablets,
      headline: `${tablets} tablet${tablets === 1 ? '' : 's'} of ${strength} once a day for 3 days`,
      interpretation:
        '• Repeat the dose if it is vomited within 1 hour.\n' +
        '• Not for severe malaria.\n' +
        '• Avoid in people with HIV taking efavirenz, zidovudine or co-trimoxazole (risk of liver injury or neutropenia).\n' +
        '• Do not give to anyone who has had liver injury or a low neutrophil count with amodiaquine.\n' +
        '• Weakness, vomiting and itching are common; warn the patient.',
    };
  },
  formula: 'Artesunate/amodiaquine tablets once a day for 3 days:\n• 4.5 to under 9 kg: one 25/67.5 mg\n• 9 to under 18 kg: one 50/135 mg\n• 18 to under 36 kg: one 100/270 mg\n• 36 kg and over: two 100/270 mg',
  references: [
    'World Health Organization. WHO guidelines for malaria. Geneva: WHO; 2025.',
    'Federal Ministry of Health, Nigeria. National guidelines for diagnosis and treatment of malaria. Abuja: FMOH; 2020.',
  ],
  resultUnit: 'tablets a day',
};

export default artesunateAmodiaquineConfig;
