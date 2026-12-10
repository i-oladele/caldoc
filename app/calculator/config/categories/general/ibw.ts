import { CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));

const CM_PER_INCH = 2.54;
const FIVE_FEET_CM = 152.4;

/** Devine ideal body weight in kg. */
export function devineIbw(heightCm: number, sex: 'male' | 'female'): number {
  const base = sex === 'male' ? 50 : 45.5;
  return base + 2.3 * ((heightCm - FIVE_FEET_CM) / CM_PER_INCH);
}

export const ibwConfig: CalculatorConfig = {
  id: 'ibw',
  name: 'Ideal Body Weight (Devine)',
  description: 'Estimates ideal body weight from height and sex, as used for drug dosing.',
  category: 'General',
  fields: [
    {
      id: 'height',
      type: 'number',
      label: 'Height',
      placeholder: 'Enter height',
      unit: 'cm',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'sex',
      type: 'radio',
      label: 'Sex',
      options: [
        { label: 'Male', value: 'male' },
        { label: 'Female', value: 'female' }
      ]
    }
  ],
  validate: (values: CalculatorValues) => {
    const errors: Record<string, string> = {};
    const height = num(values.height);
    if (isNaN(height) || height < 120 || height > 250) {
      errors.height = 'Height must be between 120 and 250 cm';
    }
    if (values.sex !== 'male' && values.sex !== 'female') {
      errors.sex = 'Please select sex';
    }
    return Object.keys(errors).length > 0 ? errors : null;
  },
  calculate: (values: CalculatorValues) => {
    const height = num(values.height);
    const ibw = devineIbw(height, values.sex === 'male' ? 'male' : 'female');

    const lines = [`Ideal body weight: ${ibw.toFixed(1)} kg (Devine)`];
    if (height < FIVE_FEET_CM) {
      lines.push('', 'The Devine formula was designed for heights of 5 feet (152.4 cm) and above; interpret results below this height with caution.');
    }

    return {
      result: Math.round(ibw * 10) / 10,
      interpretation: lines.join('\n')
    };
  },
  formula: 'Devine formula:\n' +
    '• Men: 50 kg + 2.3 kg for each inch over 5 feet\n' +
    '• Women: 45.5 kg + 2.3 kg for each inch over 5 feet\n\n' +
    'Height in inches over 5 feet = (height in cm − 152.4) / 2.54',
  references: [
    'Devine BJ. Gentamicin therapy. Drug Intell Clin Pharm. 1974;8:650-655.',
    'Pai MP, Paloucek FP. The origin of the "ideal" body weight equations. Ann Pharmacother. 2000;34(9):1066-1069.'
  ],
  resultUnit: 'kg'
};

export default ibwConfig;
