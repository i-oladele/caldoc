import { check } from '@/calculators/fields';
import type { CalculatorConfig } from '@/calculators/types';

const CRITERIA: [id: string, label: string, hint?: string][] = [
  ['consciousness', 'Impaired consciousness', 'GCS below 11 in adults, Blantyre coma score below 3 in young children.'],
  ['prostration', 'Prostration', 'Too weak to sit, stand or walk unaided; an infant cannot feed.'],
  ['convulsions', 'More than two convulsions in 24 hours'],
  ['acidosis', 'Acidosis or respiratory distress', 'Base deficit > 8 mmol/L, bicarbonate < 15 mmol/L or lactate > 5 mmol/L; deep, laboured breathing.'],
  ['hypoglycaemia', 'Hypoglycaemia', 'Glucose < 2.2 mmol/L (40 mg/dL).'],
  ['anaemia', 'Severe malarial anaemia', 'Under 12 years: Hb < 5 g/dL or PCV < 15%. Older: Hb < 7 g/dL or PCV < 20%. With parasites > 10,000/µL.'],
  ['renal', 'Kidney injury', 'Creatinine > 265 µmol/L (3 mg/dL) or urea > 20 mmol/L.'],
  ['jaundice', 'Jaundice', 'Bilirubin > 50 µmol/L (3 mg/dL) with parasites > 100,000/µL.'],
  ['oedema', 'Pulmonary oedema', 'On X-ray, or SpO₂ < 92% on air with respiratory rate > 30/min.'],
  ['bleeding', 'Significant bleeding', 'Nose, gums, venepuncture sites; haematemesis or melaena.'],
  ['shock', 'Shock', 'Capillary refill ≥ 3 s, or systolic < 70 mmHg in children, < 80 mmHg in adults, with poor perfusion.'],
  ['hyperparasitaemia', 'Hyperparasitaemia', 'P. falciparum parasitaemia > 10%.'],
];

export const severeMalariaConfig: CalculatorConfig = {
  id: 'severe-malaria',
  name: 'Severe Malaria (WHO Criteria)',
  description: 'Checks for the WHO features of severe falciparum malaria.',
  category: 'infectious',
  fields: CRITERIA.map(([id, label, hint]) => check(id, label, hint)),
  calculate: v => {
    const present = CRITERIA.filter(([id]) => v[id] === true).map(([, label]) => `• ${label}`);
    const severe = present.length > 0;
    return {
      result: present.length,
      headline: severe ? 'Severe malaria' : 'No severe features recorded',
      interpretation: severe
        ? `One feature is enough, with P. falciparum parasites and no other cause found:\n${present.join('\n')}\n\n` +
          'This is an emergency. Give parenteral artesunate without delay, check glucose, and look for bacterial sepsis and meningitis. ' +
          'If transfer is needed, give a pre-referral dose first.'
        : 'If this is confirmed malaria and the patient can take medicines by mouth, treat as uncomplicated malaria with an artemisinin-based combination. Reassess if the patient gets worse, vomits repeatedly or cannot drink.',
      status: severe ? 'danger' : 'success',
    };
  },
  formula:
    'Severe malaria = one or more of these features, with P. falciparum asexual parasitaemia and no other explanation:\n' +
    CRITERIA.map(([, label, hint]) => `• ${label}${hint ? `: ${hint}` : ''}`).join('\n'),
  references: [
    'World Health Organization. Severe malaria. Trop Med Int Health. 2014;19 Suppl 1:7-131.',
    'White NJ. Severe malaria. Malar J. 2022;21(1):284.',
    'World Health Organization. WHO guidelines for malaria. Geneva: WHO; 2025.',
  ],
  resultUnit: 'severe features',
};

export default severeMalariaConfig;
