import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { num } from '@/calculators/form';

export const shockIndexConfig: CalculatorConfig = {
  id: 'shock-index',
  name: 'Shock Index',
  description: 'Calculates the Shock Index (heart rate divided by systolic blood pressure) to assess the severity of shock.',
  category: 'critical-care',
  fields: [
    {
      id: 'heartRate',
      min: 20,
      max: 300,
      type: 'number',
      label: 'Heart Rate',
      placeholder: 'Enter heart rate (bpm)',
      unit: 'bpm',
    },
    {
      id: 'systolicBP',
      min: 30,
      max: 300,
      type: 'number',
      label: 'Systolic Blood Pressure',
      placeholder: 'Enter systolic blood pressure (mmHg)',
      unit: 'mmHg',
    }
  ],
  calculate: (values: CalculatorValues) => {
    const hr = num(values, 'heartRate');
    const sbp = num(values, 'systolicBP');
    const shockIndex = hr / sbp;
    
    let interpretation = '';
    let status: 'success' | 'warning' | 'danger' = 'success';
    
    if (shockIndex < 0.5) {
      interpretation = 'Low Shock Index (Normal)';
      status = 'success';  // Green for normal
    } else if (shockIndex <= 0.7) {
      interpretation = 'Moderate Shock Index (Mild Shock)';
      status = 'warning';  // Yellow for borderline
    } else {
      interpretation = 'High Shock Index (Severe Shock)';
      status = 'danger';   // Red for severe
    }
    
    return {
      result: parseFloat(shockIndex.toFixed(2)),
      interpretation,
      status
    };
  },
  formula: 'Shock Index = Heart Rate / Systolic Blood Pressure',
  references: [
    'Allgöwer M, Burri C. "Schockindex" [Shock index]. Dtsch Med Wochenschr. 1967;92(43):1947-1950.'
  ],
  resultUnit: ''
};

export default shockIndexConfig;
