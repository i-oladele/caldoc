import { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { HEMOGLOBIN, PRESSURE } from '@/calculators/units';
import { num } from '@/calculators/form';

export const bloodOxygenConfig: CalculatorConfig = {
  id: 'blood-oxygen',
  name: 'Oxygen Content of Blood',
  description: 'Calculates total oxygen carried in blood by hemoglobin and dissolved oxygen.',
  category: 'respiratory',
  resultUnit: 'mL/dL',
  fields: [
    {
      id: 'hemoglobin',
      min: 2,
      max: 25,
      units: HEMOGLOBIN,
      type: 'number',
      label: 'Hemoglobin',
      placeholder: 'Enter hemoglobin level',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'saturation',
      min: 0,
      max: 100,
      type: 'number',
      label: 'Oxygen Saturation',
      placeholder: 'Enter oxygen saturation',
      unit: '%',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'pao2',
      units: PRESSURE,
      min: 0,
      max: 800,
      type: 'number',
      label: 'PaO₂',
      placeholder: 'Enter partial pressure of oxygen',
      keyboardType: 'decimal-pad',
    }
  ],
  calculate: (values: CalculatorValues) => {
    // Safely parse values, defaulting to 0 if not present or invalid
    const hgb = typeof values.hemoglobin === 'string' ? num(values, 'hemoglobin') || 0 : 0;
    const sao2 = typeof values.saturation === 'string' ? num(values, 'saturation') || 0 : 0; // Keep as percentage for interpretation
    const pao2 = typeof values.pao2 === 'string' ? num(values, 'pao2') || 0 : 0;
    
    // Oxygen content equation: (1.34 * Hgb * SaO2) + (0.003 * PaO2)
    const oxygenContent = (1.34 * hgb * (sao2 / 100)) + (0.003 * pao2);
    
    // Determine status and interpretation based on oxygen content
    let status: CalculationStatus = 'success';
    let interpretation = '';
    
    if (oxygenContent < 16) {
      status = 'danger';
      interpretation = 'Low oxygen content - Consider oxygen supplementation';
    } else if (oxygenContent <= 20) {
      status = 'success';
      interpretation = 'Normal oxygen content - Adequate oxygenation';
    } else {
      status = 'warning';
      interpretation = 'High oxygen content - Monitor for oxygen toxicity';
    }
    
    // Add SpO2 interpretation as additional information
    const spo2Interpretation = sao2 < 90 
      ? 'Severe hypoxemia - Requires immediate attention' 
      : sao2 < 92 
        ? 'Mild to moderate hypoxemia - Consider oxygen' 
        : sao2 > 98 
          ? 'High oxygen saturation - Monitor for O₂ toxicity' 
          : 'Normal oxygen saturation';
    
    return {
      result: oxygenContent,
      interpretation: `${interpretation}\n${spo2Interpretation} (SpO₂: ${sao2}%)`,
      status
    };
  },
  formula: 'Oxygen Content (mL/dL) = (1.34 × Hgb × SaO₂) + (0.003 × PaO₂)\n\n' +
  'Interpretation by Oxygen Content:\n' +
  '• <16 mL/dL: Low (Red) - Consider oxygen supplementation\n' +
  '• 16-20 mL/dL: Normal (Green) - Adequate oxygenation\n' +
  '• >20 mL/dL: High (Yellow) - Monitor for O₂ toxicity\n\n' +
  'SpO₂ Reference Ranges:\n' +
  '• <90%: Severe hypoxemia\n' +
  '• 90-91%: Mild to moderate hypoxemia\n' +
  '• 92-98%: Normal range\n' +
  '• >98%: High saturation',
  references: [
    'West JB. Respiratory Physiology: The Essentials. 9th ed. Philadelphia, PA: Lippincott Williams & Wilkins; 2011.',
    'Levitzky MG. Pulmonary Physiology. 8th ed. New York, NY: McGraw-Hill Education; 2013.',
    'Nunn\'s Applied Respiratory Physiology. 8th ed. Edinburgh: Churchill Livingstone; 2016.'
  ]
};
