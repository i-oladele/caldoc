import { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

export const oxygenationIndexConfig: CalculatorConfig = {
  id: 'oxygenation-index',
  name: 'Oxygenation Index (OI)',
  description: 'Assesses the severity of respiratory failure by measuring the effectiveness of oxygen transfer in the lungs, particularly useful in ARDS patients.',
  category: 'Respiratory',
  fields: [
    {
      id: 'pao2',
      type: 'number',
      label: 'PaO₂',
      placeholder: 'Enter arterial oxygen pressure',
      unit: 'mmHg',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'fio2',
      type: 'number',
      label: 'FiO₂',
      placeholder: 'Enter inspired oxygen fraction',
      unit: '',
      keyboardType: 'decimal-pad',
      min: 0.21,
      max: 1,
      step: 0.1
    },
    {
      id: 'mean_airway_pressure',
      type: 'number',
      label: 'Mean Airway Pressure',
      placeholder: 'Enter mean airway pressure',
      unit: 'cmH₂O',
      keyboardType: 'decimal-pad',
      min: 0
    }
  ],
  validate: (values: CalculatorValues) => {
    const pao2 = typeof values.pao2 === 'string' ? parseFloat(values.pao2) : 0;
    const fio2 = typeof values.fio2 === 'string' ? parseFloat(values.fio2) : 0;
    const map = typeof values.mean_airway_pressure === 'string' ? parseFloat(values.mean_airway_pressure) : 0;
    
    if (isNaN(pao2) || pao2 <= 0) {
      return 'PaO2 must be positive';
    }
    if (isNaN(fio2) || fio2 <= 0 || fio2 > 1) {
      return 'FiO2 must be between 0 and 1';
    }
    if (isNaN(map) || map <= 0) {
      return 'Mean airway pressure must be positive';
    }
    return null;
  },
  calculate: (values: CalculatorValues) => {
    // Safely parse values, defaulting to 0 if not present or invalid
    const pao2 = typeof values.pao2 === 'string' ? parseFloat(values.pao2) || 0 : 0;
    const fio2 = typeof values.fio2 === 'string' ? parseFloat(values.fio2) || 0 : 0.21; // Default to room air
    const map = typeof values.mean_airway_pressure === 'string' ? parseFloat(values.mean_airway_pressure) || 0 : 0;
    
    // Oxygenation Index = (Mean Airway Pressure × FiO2 × 100) / PaO2
    const oxygenationIndex = (map * fio2 * 100) / (pao2 || 1); // Prevent division by zero
    const roundedOI = parseFloat(oxygenationIndex.toFixed(1));
    
    // Severity bands from the PALICC 2015 definition of pediatric ARDS (invasively ventilated children)
    let interpretation: string;
    let status: CalculationStatus;
    if (oxygenationIndex < 4) {
      status = 'success';
      interpretation = 'Below the PALICC threshold for pediatric ARDS (OI < 4)';
    } else if (oxygenationIndex < 8) {
      status = 'warning';
      interpretation = 'Mild pediatric ARDS range (4 ≤ OI < 8)';
    } else if (oxygenationIndex < 16) {
      status = 'warning';
      interpretation = 'Moderate pediatric ARDS range (8 ≤ OI < 16)';
    } else {
      status = 'danger';
      interpretation = 'Severe pediatric ARDS range (OI ≥ 16)';
    }

    return {
      result: roundedOI,
      interpretation:
        `Oxygenation Index: ${roundedOI}\n${interpretation}\n` +
        `FiO₂: ${(fio2 * 100).toFixed(0)}%, mean airway pressure: ${map} cmH₂O, PaO₂: ${pao2} mmHg\n\n` +
        'Severity bands apply to invasively ventilated children who meet the other PALICC criteria for pediatric ARDS. Adult ARDS severity uses the PaO₂/FiO₂ ratio instead.',
      status
    };
  },
  resultUnit: 'OI',
  formula: 'Oxygenation Index (OI) = (FiO₂ × mean airway pressure × 100) / PaO₂\n\n' +
  'Pediatric ARDS severity (PALICC 2015, invasive ventilation):\n' +
  '• Mild: 4 ≤ OI < 8\n' +
  '• Moderate: 8 ≤ OI < 16\n' +
  '• Severe: OI ≥ 16',
  references: [
    'Ortiz RM, Cilley RE, Bartlett RH. Extracorporeal membrane oxygenation in pediatric respiratory failure. Pediatr Clin North Am. 1987;34(1):39-46.',
    'Pediatric Acute Lung Injury Consensus Conference Group. Pediatric acute respiratory distress syndrome: consensus recommendations from the Pediatric Acute Lung Injury Consensus Conference. Pediatr Crit Care Med. 2015;16(5):428-439.'
  ]
};

export default oxygenationIndexConfig;
