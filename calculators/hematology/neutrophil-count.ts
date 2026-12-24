import { number, round } from '@/calculators/fields';
import { num, has } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const neutrophilCountConfig: CalculatorConfig = {
  id: 'neutrophil-count',
  name: 'Absolute Neutrophil Count',
  description: 'Neutrophils from the white cell count and differential.',
  category: 'hematology',
  fields: [
    number('wbc', 'White cell count', 0.01, 500, '× 10⁹/L'),
    number('neutrophils', 'Neutrophils', 0, 100, '%'),
    number('bands', 'Band forms', 0, 100, '%', { required: false, hint: 'Optional, if reported separately.' }),
  ],
  validate: v => (num(v, 'neutrophils') + (has(v, 'bands') ? num(v, 'bands') : 0) > 100 ? { bands: 'Neutrophils and bands add up to more than 100%.' } : null),
  calculate: v => {
    const anc = round((num(v, 'wbc') * (num(v, 'neutrophils') + (has(v, 'bands') ? num(v, 'bands') : 0))) / 100, 3);
    const band: [string, string, CalculationStatus] =
      anc < 0.5
        ? ['Severe neutropenia', 'High risk of serious infection. With a fever, treat as neutropenic sepsis: cultures and broad-spectrum IV antibiotics within 1 hour.', 'danger']
        : anc < 1
          ? ['Moderate neutropenia', 'Raised risk of infection. Look for the cause: medicines, chemotherapy, HIV, malaria, typhoid, marrow disease.', 'warning']
          : anc < 1.5
            ? ['Mild neutropenia', 'Little added risk of infection. Repeat the count and review medicines.', 'warning']
            : anc > 7.5
              ? ['Raised neutrophil count', 'Think of bacterial infection, inflammation, steroids, stress and myeloproliferative disease.', 'warning']
              : ['Normal', 'Usual adult range is 1.5 to 7.5 × 10⁹/L.', 'success'];
    return {
      result: anc,
      headline: band[0],
      interpretation: `${band[1]}\n\nCounts of 1.0 to 1.5 are often normal in people of West African descent who lack the Duffy antigen on red cells. This is harmless and does not raise the risk of infection.`,
      status: band[2],
    };
  },
  formula: 'ANC = white cell count × (neutrophils % + bands %) ÷ 100',
  references: [
    'Hsieh MM, Everhart JE, Byrd-Holt DD, Tisdale JF, Rodgers GP. Prevalence of neutropenia in the U.S. population: age, sex, smoking status, and ethnic differences. Ann Intern Med. 2007;146(7):486-492.',
    'Freifeld AG, Bow EJ, Sepkowitz KA, et al. Clinical practice guideline for the use of antimicrobial agents in neutropenic patients with cancer: 2010 update by the IDSA. Clin Infect Dis. 2011;52(4):e56-e93.',
  ],
  resultUnit: '× 10⁹/L',
};

export default neutrophilCountConfig;
