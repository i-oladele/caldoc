import { weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const resomalConfig: CalculatorConfig = {
  id: 'resomal',
  name: 'ReSoMal in Severe Malnutrition',
  description: 'Oral rehydration volumes for a malnourished child with dehydration.',
  category: 'pediatrics',
  fields: [weightKg(2, 30)],
  calculate: v => {
    const weight = num(v, 'weight');
    const dose = weight * 5;
    return {
      result: Math.round(dose),
      headline: `${show(dose)} mL every 30 minutes for the first 2 hours`,
      interpretation:
        `By mouth or nasogastric tube:\n• First 2 hours: ${show(dose)} mL (5 mL/kg) every 30 minutes, ${show(dose * 4)} mL in all.\n` +
        `• Next 4 to 10 hours: ${show(dose)} to ${show(dose * 2)} mL (5 to 10 mL/kg) an hour, in alternate hours with F-75.\n\n` +
        'Check every 30 minutes at first, then hourly. Stop at once if breathing rises by 5/min and pulse by 25/min, or if the liver enlarges or neck veins fill: this is fluid overload.\n\n' +
        '• Avoid IV fluids unless the child is in shock.\n• For suspected cholera or profuse watery diarrhoea, use standard low-osmolarity ORS instead.\n• Protocols differ: some national and MSF guides use other rates.',
      status: 'warning',
    };
  },
  formula: 'First 2 hours: 5 mL/kg every 30 minutes\nNext 4 to 10 hours: 5 to 10 mL/kg/hour, in alternate hours with F-75',
  references: [
    'World Health Organization. Pocket book of hospital care for children. 2nd ed. Geneva: WHO; 2013.',
    'World Health Organization. Guideline: updates on the management of severe acute malnutrition in infants and children. Geneva: WHO; 2013.',
  ],
  resultUnit: 'mL per dose',
};

export default resomalConfig;
