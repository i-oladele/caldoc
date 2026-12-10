import { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));

export const bmiConfig: CalculatorConfig = {
  id: 'bmi',
  name: 'Body Mass Index (BMI)',
  description: 'Calculates adult BMI from weight and height, with the WHO weight categories.',
  category: 'General',
  fields: [
    {
      id: 'weight',
      type: 'number',
      label: 'Weight',
      placeholder: 'Enter weight',
      unit: 'kg',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'height',
      type: 'number',
      label: 'Height',
      placeholder: 'Enter height',
      unit: 'cm',
      keyboardType: 'decimal-pad'
    }
  ],
  validate: (values: CalculatorValues) => {
    const errors: Record<string, string> = {};
    const weight = num(values.weight);
    const height = num(values.height);
    if (isNaN(weight) || weight < 20 || weight > 400) {
      errors.weight = 'Weight must be between 20 and 400 kg';
    }
    if (isNaN(height) || height < 100 || height > 250) {
      errors.height = 'Height must be between 100 and 250 cm';
    }
    return Object.keys(errors).length > 0 ? errors : null;
  },
  calculate: (values: CalculatorValues) => {
    const weight = num(values.weight);
    const heightM = num(values.height) / 100;
    const bmi = weight / (heightM * heightM);

    let category: string;
    let status: CalculationStatus;
    if (bmi < 18.5) {
      category = 'Underweight';
      status = 'warning';
    } else if (bmi < 25) {
      category = 'Normal weight';
      status = 'success';
    } else if (bmi < 30) {
      category = 'Overweight (pre-obese)';
      status = 'warning';
    } else if (bmi < 35) {
      category = 'Obesity class I';
      status = 'danger';
    } else if (bmi < 40) {
      category = 'Obesity class II';
      status = 'danger';
    } else {
      category = 'Obesity class III';
      status = 'danger';
    }

    return {
      result: Math.round(bmi * 10) / 10,
      status,
      interpretation:
        `${category} (WHO classification)\n\n` +
        'For Asian populations, WHO suggests lower action points: 23 for increased risk and 27.5 for high risk.\n' +
        'For anyone under 20, use the BMI percentile calculator instead.'
    };
  },
  formula: 'BMI = weight (kg) / height (m)²\n\n' +
    'WHO adult categories (kg/m²):\n' +
    '• Underweight: <18.5\n' +
    '• Normal: 18.5–24.9\n' +
    '• Overweight (pre-obese): 25.0–29.9\n' +
    '• Obesity class I: 30.0–34.9\n' +
    '• Obesity class II: 35.0–39.9\n' +
    '• Obesity class III: ≥40',
  references: [
    'World Health Organization. Obesity: preventing and managing the global epidemic. Report of a WHO consultation. World Health Organ Tech Rep Ser. 2000;894:i-xii, 1-253.',
    'WHO Expert Consultation. Appropriate body-mass index for Asian populations and its implications for policy and intervention strategies. Lancet. 2004;363(9403):157-163.'
  ],
  resultUnit: 'kg/m²'
};

export default bmiConfig;
