import { num } from '@/calculators/form';
import type { CalculatorConfig, CalculatorValues } from '@/calculators/types';

/** Nadler's equations for adult blood volume in litres, from height (m) and weight (kg). */
export function nadlerBloodVolume(sex: 'male' | 'female', heightM: number, weightKg: number): number {
  return sex === 'male'
    ? 0.3669 * heightM ** 3 + 0.03219 * weightKg + 0.6041
    : 0.3561 * heightM ** 3 + 0.03308 * weightKg + 0.1833;
}

export const estimatedBloodVolumeConfig: CalculatorConfig = {
  id: 'estimated-blood-volume',
  name: 'Estimated Blood Volume',
  description: 'Estimates total blood volume in adults from sex, height and weight (Nadler equation).',
  category: 'general',
  fields: [
    {
      id: 'sex',
      type: 'radio',
      label: 'Sex',
      options: [
        { label: 'Male', value: 'male' },
        { label: 'Female', value: 'female' },
      ],
    },
    {
      id: 'height',
      type: 'number',
      label: 'Height',
      min: 120,
      max: 230,
      unit: 'cm',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'weight',
      type: 'number',
      label: 'Weight',
      min: 30,
      max: 250,
      unit: 'kg',
      keyboardType: 'decimal-pad',
    },
  ],
  calculate: (values: CalculatorValues) => {
    const weight = num(values, 'weight');
    const litres = nadlerBloodVolume(values.sex === 'female' ? 'female' : 'male', num(values, 'height') / 100, weight);
    const ml = Math.round(litres * 1000);

    return {
      result: ml,
      interpretation:
        `That is about ${Math.round(ml / weight)} mL/kg.\n\n` +
        'The equation was derived in healthy adults; it is less accurate in obesity, pregnancy and children.',
    };
  },
  formula:
    'Nadler equation (blood volume in litres; height in metres, weight in kg):\n' +
    '• Men: 0.3669 × height³ + 0.03219 × weight + 0.6041\n' +
    '• Women: 0.3561 × height³ + 0.03308 × weight + 0.1833',
  references: [
    'Nadler SB, Hidalgo JH, Bloch T. Prediction of blood volume in normal human adults. Surgery. 1962;51(2):224-232.',
    'Sharma R, Sharma S. Physiology, Blood Volume. In: StatPearls. Treasure Island (FL): StatPearls Publishing. https://www.ncbi.nlm.nih.gov/books/NBK526077/',
  ],
  resultUnit: 'mL',
};

export default estimatedBloodVolumeConfig;
