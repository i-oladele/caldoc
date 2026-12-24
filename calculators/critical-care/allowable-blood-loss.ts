import { number, choice, weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const allowableBloodLossConfig: CalculatorConfig = {
  id: 'allowable-blood-loss',
  name: 'Allowable Blood Loss',
  description: 'Blood a patient can lose in surgery before transfusion is needed.',
  category: 'critical-care',
  fields: [
    weightKg(0.5, 250),
    choice('volume', 'Patient', [
      ['Preterm baby (95 mL/kg)', '95'],
      ['Term baby (85 mL/kg)', '85'],
      ['Infant (80 mL/kg)', '80'],
      ['Man or child (75 mL/kg)', '75'],
      ['Woman (65 mL/kg)', '65'],
    ]),
    number('start', 'Starting PCV', 10, 70, '%', { hint: 'PCV is roughly 3 times the haemoglobin in g/dL.' }),
    number('lowest', 'Lowest acceptable PCV', 10, 60, '%', { hint: 'Often 21 to 24% in healthy adults, higher in heart disease.' }),
  ],
  validate: v => (num(v, 'lowest') >= num(v, 'start') ? { lowest: 'Must be lower than the starting PCV.' } : null),
  calculate: v => {
    const volume = num(v, 'weight') * num(v, 'volume');
    const [start, lowest] = [num(v, 'start'), num(v, 'lowest')];
    const loss = (volume * (start - lowest)) / ((start + lowest) / 2);
    return {
      result: Math.round(loss),
      headline: `About ${show(loss)} mL (${show((loss / volume) * 100)}% of blood volume)`,
      interpretation:
        `Estimated blood volume: ${show(volume)} mL.\n\n` +
        'Assumes the volume is replaced as it is lost: with crystalloid at about 3 mL for each mL of blood, or colloid 1 for 1.\n\n' +
        'Decide on transfusion from the patient’s condition, continuing bleeding and measured haemoglobin, not from this figure alone. People with sickle cell disease and chronic anaemia need an individual plan.',
      status: 'warning',
    };
  },
  formula: 'Allowable loss = blood volume × (starting PCV − lowest PCV) ÷ average of the two',
  references: [
    'Gross JB. Estimating allowable blood loss: corrected for dilution. Anesthesiology. 1983;58(3):277-280.',
  ],
  resultUnit: 'mL',
};

export default allowableBloodLossConfig;
