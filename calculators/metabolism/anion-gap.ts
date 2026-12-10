import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { num } from '@/calculators/form';

export const anionGapConfig: CalculatorConfig = {
  id: 'anion-gap',
  name: 'Anion Gap',
  description: 'Calculate the anion gap, which is used to help identify the cause of metabolic acidosis.',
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
      id: 'chloride',
      min: 50,
      max: 150,
      unit: 'mmol/L',
      type: 'number',
      label: 'Chloride',
      placeholder: 'Enter chloride (mEq/L)',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'bicarbonate',
      min: 1,
      max: 60,
      unit: 'mmol/L',
      type: 'number',
      label: 'Bicarbonate',
      placeholder: 'Enter bicarbonate (mEq/L)',
      keyboardType: 'decimal-pad',
    }
  ],
  calculate: (values: CalculatorValues) => {
    const sodium = num(values, 'sodium');
    const chloride = num(values, 'chloride');
    const bicarbonate = num(values, 'bicarbonate');
    const anionGap = sodium - (chloride + bicarbonate);
    
    let interpretation = '';
    let status: 'success' | 'warning' | 'danger' = 'success';
    
    if (anionGap < 8) {
      interpretation = 'Low Anion Gap - Consider hypoalbuminemia, multiple myeloma, or other causes';
      status = 'warning';
    } else if (anionGap <= 12) {
      interpretation = 'Normal Anion Gap - No significant acid-base disturbance detected';
      status = 'success';
    } else if (anionGap <= 16) {
      interpretation = 'Mildly Elevated Anion Gap - Possible early metabolic acidosis';
      status = 'warning';
    } else {
      interpretation = 'High Anion Gap - Suggests significant metabolic acidosis';
      status = 'danger';
    }
    
    return {
      result: parseFloat(anionGap.toFixed(1)),
      interpretation,
      status
    };
  },
  formula: 'Anion Gap = Sodium - (Chloride + Bicarbonate)',
  references: [
    'Kraut JA, Madias NE. Serum anion gap: its uses and limitations in clinical medicine. Clin J Am Soc Nephrol. 2007;2(1):162-174.'
  ],
  resultUnit: 'mEq/L'
};

export default anionGapConfig;
