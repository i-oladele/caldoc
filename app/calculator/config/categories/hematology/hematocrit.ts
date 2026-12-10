import { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));

/** Typical adult reference ranges (%); laboratories set their own. */
const REFERENCE_RANGE = {
  male: { low: 40, high: 52 },
  female: { low: 36, high: 48 },
} as const;

export const hematocritConfig: CalculatorConfig = {
  id: 'hematocrit',
  name: 'Hematocrit',
  description: 'Calculates hematocrit from the red cell count and mean cell volume (MCV).',
  category: 'Hematology',
  fields: [
    {
      id: 'rbc',
      type: 'number',
      label: 'RBC Count',
      placeholder: 'Enter RBC count',
      unit: '×10¹²/L',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'mcv',
      type: 'number',
      label: 'MCV',
      placeholder: 'Enter MCV',
      unit: 'fL',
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
    const rbc = num(values.rbc);
    const mcv = num(values.mcv);
    if (isNaN(rbc) || rbc < 0.5 || rbc > 10) {
      errors.rbc = 'RBC count must be between 0.5 and 10 ×10¹²/L';
    }
    if (isNaN(mcv) || mcv < 40 || mcv > 150) {
      errors.mcv = 'MCV must be between 40 and 150 fL';
    }
    if (values.sex !== 'male' && values.sex !== 'female') {
      errors.sex = 'Please select sex';
    }
    return Object.keys(errors).length > 0 ? errors : null;
  },
  calculate: (values: CalculatorValues) => {
    const rbc = num(values.rbc);
    const mcv = num(values.mcv);
    const sex = values.sex === 'male' ? 'male' : 'female';
    const hematocrit = (rbc * mcv) / 10;
    const range = REFERENCE_RANGE[sex];

    let finding: string;
    let status: CalculationStatus;
    if (hematocrit < range.low) {
      finding = 'Below the typical reference range';
      status = 'warning';
    } else if (hematocrit > range.high) {
      finding = 'Above the typical reference range';
      status = 'warning';
    } else {
      finding = 'Within the typical reference range';
      status = 'success';
    }

    return {
      result: Math.round(hematocrit * 10) / 10,
      status,
      interpretation:
        `Hematocrit: ${hematocrit.toFixed(1)}%\n` +
        `${finding} (${sex === 'male' ? 'men' : 'women'}: ${range.low}–${range.high}%).\n` +
        'Reference ranges vary by laboratory, altitude and population.'
    };
  },
  formula: 'Hematocrit (%) = RBC (×10¹²/L) × MCV (fL) / 10',
  references: [
    'Bain BJ, Bates I, Laffan MA, eds. Dacie and Lewis Practical Haematology. 12th ed. Elsevier; 2017.'
  ],
  resultUnit: '%'
};

export default hematocritConfig;
