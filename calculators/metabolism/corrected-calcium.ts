import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { ALBUMIN, CALCIUM } from '@/calculators/units';
import { num } from '@/calculators/form';

export const correctedCalciumConfig: CalculatorConfig = {
  id: 'corrected-calcium',
  name: 'Corrected Calcium',
  description: 'Calculates the corrected total calcium level based on albumin levels',
  category: 'metabolism',
  fields: [
    {
      id: 'totalCalcium',
      min: 2,
      max: 20,
      units: CALCIUM,
      type: 'number',
      label: 'Total Calcium',
      placeholder: 'Enter total calcium (mg/dL)',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'albumin',
      min: 0.5,
      max: 7,
      units: ALBUMIN,
      type: 'number',
      label: 'Albumin',
      placeholder: 'Enter albumin (g/dL)',
      keyboardType: 'decimal-pad',
    }
  ],
  calculate: (values: CalculatorValues) => {
    const totalCalcium = num(values, 'totalCalcium');
    const albumin = num(values, 'albumin');
    
    const correctedCalcium = totalCalcium + 0.8 * (4 - albumin);
    
    let interpretation = '';
    let status: 'success' | 'warning' | 'danger' = 'success';
    
    if (correctedCalcium < 8.5) {
      interpretation = 'Hypocalcemia';
      status = 'danger';
    } else if (correctedCalcium <= 10.5) {
      interpretation = 'Normal calcium level';
      status = 'success';
    } else {
      interpretation = 'Hypercalcemia';
      status = 'danger';
    }
    
    // Shown in mmol/L when calcium was entered in mmol/L (equivalent to Ca + 0.02 × (40 − albumin in g/L)).
    const si = values.totalCalciumUnit === 'mmol/L';
    return {
      result: si ? Math.round((correctedCalcium / 4.008) * 100) / 100 : Math.round(correctedCalcium * 10) / 10,
      resultUnit: si ? 'mmol/L' : 'mg/dL',
      interpretation: `${interpretation} (reference range 8.5–10.5 mg/dL, 2.12–2.62 mmol/L; use your laboratory's range)`,
      status,
    };
  },
  formula: 'Corrected calcium (mg/dL) = total calcium (mg/dL) + 0.8 × (4 − albumin in g/dL)\n\nIn SI units: corrected calcium (mmol/L) = total calcium (mmol/L) + 0.02 × (40 − albumin in g/L)',
  references: [
    'Payne RB, Little AJ, Williams RB, Milner JR. Interpretation of serum calcium in patients with abnormal serum proteins. Br Med J. 1973;4(5893):643-646.'
  ],
  resultUnit: 'mg/dL'
};

export default correctedCalciumConfig;
