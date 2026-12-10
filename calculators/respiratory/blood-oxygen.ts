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
    const hgb = num(values, 'hemoglobin'); // g/dL
    const sao2 = num(values, 'saturation'); // %
    const pao2 = num(values, 'pao2'); // mmHg
    
    // Oxygen content equation: (1.34 * Hgb * SaO2) + (0.003 * PaO2)
    const oxygenContent = (1.34 * hgb * (sao2 / 100)) + (0.003 * pao2);
    
    // Determine status and interpretation based on oxygen content
    let status: CalculationStatus = 'success';
    let interpretation = '';
    
    if (oxygenContent < 16) {
      status = 'danger';
      interpretation =
        'Low arterial oxygen content. Look at both haemoglobin and saturation: anaemia lowers the content as much as hypoxaemia does, ' +
        'and supplemental oxygen does not correct anaemia.';
    } else {
      status = 'success';
      interpretation = 'Within the usual range (about 20 mL/dL in a healthy adult).';
    }

    const bound = 1.34 * hgb * (sao2 / 100);
    return {
      result: oxygenContent,
      interpretation:
        `${interpretation}\n\n` +
        `Bound to haemoglobin: ${bound.toFixed(1)} mL/dL\n` +
        `Dissolved in plasma: ${(0.003 * pao2).toFixed(2)} mL/dL`,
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
