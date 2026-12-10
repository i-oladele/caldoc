import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { BUN, GLUCOSE } from '@/calculators/units';
import { num } from '@/calculators/form';

export const serumOsmolalityConfig: CalculatorConfig = {
  id: 'serum-osmolality',
  name: 'Serum Osmolality',
  description: 'Calculates serum osmolality using sodium, glucose, and BUN levels',
  category: 'metabolism',
  fields: [
    {
      id: 'sodium',
      min: 100,
      max: 200,
      unit: 'mmol/L',
      type: 'number',
      label: 'Sodium',
      placeholder: 'Enter sodium (mEq/L)',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'glucose',
      min: 10,
      max: 2000,
      units: GLUCOSE,
      type: 'number',
      label: 'Glucose',
      placeholder: 'Enter glucose (mg/dL)',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'bun',
      label: 'Urea / BUN',
      min: 1,
      max: 300,
      units: BUN,
      type: 'number',
      placeholder: 'Enter BUN (mg/dL)',
      keyboardType: 'decimal-pad',
    }
  ],
  calculate: (values: CalculatorValues) => {
    const sodium = num(values, 'sodium');
    const glucose = num(values, 'glucose');
    const bun = num(values, 'bun');
    const osmolality = 2 * sodium + (glucose / 18) + (bun / 2.8);
    
    let interpretation = '';
    let status: 'success' | 'warning' | 'danger' = 'success';
    
    if (osmolality < 275) {
      interpretation = 'Low Osmolality';
      status = 'danger';
    } else if (osmolality <= 295) {
      interpretation = 'Normal Osmolality';
      status = 'success';
    } else if (osmolality <= 300) {
      interpretation = 'Borderline High Osmolality';
      status = 'warning';
    } else {
      interpretation = 'High Osmolality';
      status = 'danger';
    }
    
    return {
      result: parseFloat(osmolality.toFixed(1)),
      interpretation,
      status,
      resultDetails: [
        { label: 'Serum Osmolality', value: `${osmolality.toFixed(1)} mOsm/kg`, status },
        { label: 'Interpretation', value: interpretation, status }
      ]
    };
  },
  formula: 'Serum Osmolality = 2 × Na + (Glucose/18) + (BUN/2.8)',
  references: [
    'Dorwart WV, Chalmers L. Comparison of methods for calculating serum osmolality from chemical concentrations, and the prognostic value of such calculations. Clin Chem. 1975;21(2):190-194.'
  ],
  resultUnit: 'mOsm/kg'
};

export default serumOsmolalityConfig;
