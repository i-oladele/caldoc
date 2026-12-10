import { CalculationResult, CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { HEIGHT_INCHES } from '@/calculators/units';
import { num } from '@/calculators/form';

export const tidalVolumeConfig: CalculatorConfig = {
  id: 'tidal-volume',
  name: 'Tidal Volume Calculator',
  description: 'Calculates the appropriate tidal volume for mechanical ventilation based on predicted body weight and ARDSnet protocol.',
  category: 'respiratory',
  fields: [
    { 
      id: 'height',
      min: 40,
      max: 96,
      units: HEIGHT_INCHES,
      type: 'number',
      label: 'Height', 
      placeholder: 'Enter height (inches)', 
      keyboardType: 'numeric',
    },
    {
      id: 'sex',
      type: 'select',
      label: 'Sex',
      options: [
        { label: 'Male', value: 'M' },
        { label: 'Female', value: 'F' }
      ],
      placeholder: 'Select sex',
      defaultValue: ''
    },
    { 
      id: 'desiredVolume',
      type: 'number',
      label: 'Desired Tidal Volume', 
      placeholder: 'Enter desired volume (mL/kg)', 
      unit: 'mL/kg', 
      keyboardType: 'numeric',
      min: 6,
      max: 8,
    }
  ],
  calculate: (values: CalculatorValues): CalculationResult => {
    const height = num(values, 'height'); // inches
    const sex = values.sex === 'M' ? 'M' : 'F';
    const desiredVolume = num(values, 'desiredVolume');
    
    // Calculate ideal body weight (IBW) in kg
    let ibw: number;
    if (sex === 'M') {
      ibw = 50 + 2.3 * (height - 60);
    } else {
      ibw = 45.5 + 2.3 * (height - 60);
    }
    
    // Calculate tidal volume
    const tidalVolume = Math.round(ibw * desiredVolume);
    
    return {
      result: tidalVolume,
      interpretation:
        `Predicted body weight: ${ibw.toFixed(1)} kg (${sex === 'M' ? 'male' : 'female'}, ${(height * 2.54).toFixed(0)} cm)\n` +
        `Tidal volume at ${desiredVolume} mL/kg: ${tidalVolume} mL`,
    };
  },
  formula: 'Tidal Volume = IBW × (6-8 mL/kg)\nwhere IBW (kg) = 50 + 2.3 × (height in inches - 60) for males\nor 45.5 + 2.3 × (height in inches - 60) for females',
  references: [
    'Acute Respiratory Distress Syndrome Network. Ventilation with lower tidal volumes as compared with traditional tidal volumes for acute lung injury and the acute respiratory distress syndrome. N Engl J Med. 2000;342(18):1301-1308.'
  ],
  resultUnit: 'mL'
};
