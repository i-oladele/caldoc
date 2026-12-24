import { number, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const malariaParasiteDensityConfig: CalculatorConfig = {
  id: 'malaria-parasite-density',
  name: 'Malaria Parasite Density',
  description: 'Parasites per microlitre of blood from a thick film count.',
  category: 'infectious',
  fields: [
    number('parasites', 'Parasites counted', 0, 100000, '', { hint: 'Asexual parasites only; do not count gametocytes.' }),
    number('wbcCounted', 'White cells counted', 1, 2000, '', {
      hint: 'Usually 200, or 500 when few parasites are seen.',
      defaultValue: '200',
    }),
    number('wbc', 'White cell count', 500, 100000, '/µL', {
      hint: 'WHO assumes 8000/µL when the patient’s own count is not known.',
      defaultValue: '8000',
    }),
  ],
  calculate: v => {
    const density = (num(v, 'parasites') * num(v, 'wbc')) / num(v, 'wbcCounted');
    // 5 million red cells/µL: 1% parasitaemia is about 50,000/µL.
    const percent = density / 50000;
    const approx = `${percent < 0.1 ? 'Less than 0.1' : `About ${show(percent, 1)}`}% of red cells, assuming 5 million red cells/µL.`;
    if (density === 0) {
      return {
        result: 0,
        headline: 'No parasites counted',
        interpretation:
          'One negative film does not exclude malaria. If suspicion remains, repeat the film every 12 to 24 hours (three films) or do a rapid test.',
      };
    }
    const status = density >= 500000 ? 'danger' : density >= 100000 ? 'warning' : 'success';
    return {
      result: Math.round(density),
      headline:
        status === 'danger'
          ? 'Hyperparasitaemia: about 10% or more'
          : status === 'warning'
            ? 'High parasite count'
            : 'Below the usual high-count threshold',
      interpretation:
        `${approx}\n\n` +
        (status === 'danger'
          ? 'P. falciparum parasitaemia above 10% is a criterion for severe malaria: treat with parenteral artesunate.'
          : status === 'warning'
            ? 'High counts carry a greater risk of deterioration and treatment failure. Look for signs of severe malaria and monitor closely.'
            : 'A low count does not exclude severe malaria. Judge severity on the clinical picture.'),
      status,
    };
  },
  formula: 'Parasites/µL = parasites counted × white cell count ÷ white cells counted\n\nWhite cell count is taken as 8000/µL if unknown.',
  references: [
    'World Health Organization. Basic malaria microscopy: Part I. Learner’s guide. 2nd ed. Geneva: WHO; 2010.',
    'White NJ. Severe malaria. Malar J. 2022;21(1):284.',
  ],
  resultUnit: 'parasites/µL',
};

export default malariaParasiteDensityConfig;
