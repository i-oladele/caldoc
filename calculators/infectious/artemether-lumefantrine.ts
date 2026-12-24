import { weightKg } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const artemetherLumefantrineConfig: CalculatorConfig = {
  id: 'artemether-lumefantrine',
  name: 'Artemether-Lumefantrine Dose',
  description: 'Tablets by weight for uncomplicated malaria (20/120 mg tablets).',
  category: 'infectious',
  fields: [weightKg(5, 200, { hint: 'For babies under 5 kg, get specialist advice.' })],
  calculate: v => {
    const weight = num(v, 'weight');
    const tablets = weight < 15 ? 1 : weight < 25 ? 2 : weight < 35 ? 3 : 4;
    return {
      result: tablets,
      headline: `${tablets} tablet${tablets === 1 ? '' : 's'} twice a day for 3 days (${tablets * 6} in total)`,
      interpretation:
        `Each dose is ${tablets * 20} mg artemether with ${tablets * 120} mg lumefantrine. ` +
        `${tablets === 4 ? 'With 80/480 mg tablets, give 1 per dose.' : 'Dispersible tablets of the same strength suit young children.'}\n\n` +
        '• Give the second dose 8 hours after the first, then morning and evening on days 2 and 3.\n' +
        '• Take with food or milk: lumefantrine needs fat to be absorbed.\n' +
        '• Repeat the dose if it is vomited within 1 hour.\n' +
        '• Not for severe malaria. Avoid with other medicines that prolong the QT interval.',
    };
  },
  formula: '20/120 mg tablets per dose, twice a day for 3 days (6 doses):\n• 5 to under 15 kg: 1\n• 15 to under 25 kg: 2\n• 25 to under 35 kg: 3\n• 35 kg and over: 4',
  references: [
    'World Health Organization. WHO guidelines for malaria. Geneva: WHO; 2025.',
    'Federal Ministry of Health, Nigeria. National guidelines for diagnosis and treatment of malaria. Abuja: FMOH; 2020.',
  ],
  resultUnit: 'tablets per dose',
};

export default artemetherLumefantrineConfig;
