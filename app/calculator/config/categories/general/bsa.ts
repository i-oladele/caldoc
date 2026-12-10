import { CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));

export const bsaConfig: CalculatorConfig = {
  id: 'bsa',
  name: 'Body Surface Area (Mosteller)',
  description: 'Calculates body surface area from height and weight using the Mosteller formula.',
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
      id: 'weight',
      type: 'number',
      label: 'Weight',
      placeholder: 'Enter weight',
      unit: 'kg',
      keyboardType: 'decimal-pad'
    }
  ],
  validate: (values: CalculatorValues) => {
    const errors: Record<string, string> = {};
    const height = num(values.height);
    const weight = num(values.weight);
    if (isNaN(height) || height < 30 || height > 250) {
      errors.height = 'Height must be between 30 and 250 cm';
    }
    if (isNaN(weight) || weight < 0.5 || weight > 400) {
      errors.weight = 'Weight must be between 0.5 and 400 kg';
    }
    return Object.keys(errors).length > 0 ? errors : null;
  },
  calculate: (values: CalculatorValues) => {
    const height = num(values.height);
    const weight = num(values.weight);
    const bsa = Math.sqrt((height * weight) / 3600);

    return {
      result: Math.round(bsa * 100) / 100,
      interpretation: `Body surface area: ${bsa.toFixed(2)} m² (Mosteller)`
    };
  },
  formula: 'Mosteller formula:\n' +
    'BSA (m²) = √(height (cm) × weight (kg) / 3600)\n\n' +
    'Used for body-surface-area-based drug dosing (for example chemotherapy) and for indexing cardiac output and other measures. Other formulas, such as Du Bois and Haycock, give slightly different results.',
  references: [
    'Mosteller RD. Simplified calculation of body-surface area. N Engl J Med. 1987;317(17):1098.',
    'Du Bois D, Du Bois EF. A formula to estimate the approximate surface area if height and weight be known. Arch Intern Med. 1916;17:863-871.',
    'Haycock GB, Schwartz GJ, Wisotsky DH. Geometric method for measuring body surface area: a height-weight formula validated in infants, children, and adults. J Pediatr. 1978;93(1):62-66.'
  ],
  resultUnit: 'm²'
};

export default bsaConfig;
