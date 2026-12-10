import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { CREATININE, PHOSPHATE, URINE_CREATININE } from '@/calculators/units';

export const trpConfig: CalculatorConfig = {
  id: 'trp',
  name: 'Tubular Reabsorption of Phosphate (TRP)',
  description: 'Assesses renal phosphate handling and helps in the evaluation of disorders of phosphate metabolism.',
  category: 'nephrology',
  resultUnit: '%',
  fields: [
    {
      id: 'serumPhosphorus',
      label: 'Serum Phosphate',
      min: 0.5,
      max: 20,
      units: PHOSPHATE,
      type: 'number',
      placeholder: 'Enter serum phosphorus level',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'serumCreatinine',
      min: 0.1,
      max: 25,
      units: CREATININE,
      type: 'number',
      label: 'Serum Creatinine',
      placeholder: 'Enter serum creatinine level',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'urinePhosphorus',
      label: 'Urine Phosphate',
      min: 1,
      max: 500,
      units: PHOSPHATE,
      type: 'number',
      placeholder: 'Enter urine phosphorus level',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'urineCreatinine',
      min: 1,
      max: 1000,
      units: URINE_CREATININE,
      type: 'number',
      label: 'Urine Creatinine',
      placeholder: 'Enter urine creatinine level',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'urineVolume',
      label: 'Urine Volume (24-hour)',
      min: 0.1,
      max: 10,
      type: 'number',
      placeholder: 'Enter 24-hour urine volume',
      unit: 'L',
      keyboardType: 'decimal-pad',
    }
  ],
  calculate: (values: CalculatorValues) => {
    const parseValue = (val: string | number | boolean): number => {
      if (typeof val === 'number') return val;
      if (typeof val === 'string') return parseFloat(val);
      return 0; // Shouldn't happen due to validation
    };
    
    const serumP = parseValue(values.serumPhosphorus);
    const serumCr = parseValue(values.serumCreatinine);
    const urineP = parseValue(values.urinePhosphorus);
    const urineCr = parseValue(values.urineCreatinine);
    const urineVol = parseValue(values.urineVolume) * 1000; // Convert L to mL
    
    // Calculate TRP = 1 - [(urine phosphorus × serum creatinine) / (serum phosphorus × urine creatinine)] × 100
    const trp = 100 * (1 - ((urineP * serumCr) / (serumP * urineCr)));
    
    // Calculate phosphate excretion rate
    const phosphateExcretion = (urineP * urineVol) / (1440 * serumP);
    
    let interpretation = '';
    let status: 'success' | 'warning' | 'danger';
    
    if (trp < 80) {
      interpretation = 'Low TRP suggests renal phosphate wasting.';
      status = 'danger'; // Red for abnormal (low)
    } else if (trp <= 95) {
      interpretation = 'Normal TRP. Normal renal phosphate handling.';
      status = 'success'; // Green for normal
    } else {
      interpretation = 'High TRP suggests increased phosphate reabsorption.';
      status = 'warning'; // Yellow for high
    }
    
    // Add potential causes and clinical notes
    const details = [
      `TRP: ${trp.toFixed(1)}%`,
      `Interpretation: ${interpretation}`,
      `Phosphate Excretion Rate: ${phosphateExcretion.toFixed(2)} mmol/min`,
      '',
      'Reference Ranges (Updated 2024):',
      '• Normal: 85-95%',
      '• Low: <85% (Phosphate wasting)',
      '• High: >95% (Increased reabsorption)',
      '',
      'Clinical Interpretation:',
      '• Low TRP (<85%) may indicate:',
      '  - Fanconi syndrome',
      '  - Hyperparathyroidism',
      '  - Vitamin D deficiency',
      '  - Renal tubular acidosis',
      '• High TRP (>95%) may indicate:',
      '  - Low phosphate intake',
      '  - Recovery after phosphate depletion',
      '  - Pre-renal conservation states',
      '• Always interpret in clinical context with:',
      '  - Serum phosphate levels',
      '  - PTH levels',
      '  - Vitamin D status',
      '  - Urinary phosphate excretion'
    ];
    
    return {
      result: trp,
      status: status,
      interpretation: `TRP: ${trp.toFixed(1)}%\n${interpretation}`,
      details: details
    };
  },
  formula: 'TRP (%) = [1 - (Urine P × Serum Cr) / (Serum P × Urine Cr)] × 100',
  references: [
    'National Kidney Foundation. K/DOQI clinical practice guidelines for bone metabolism and disease in chronic kidney disease. Am J Kidney Dis. 2003;42(4 Suppl 3):S1-S201.'
  ]
};
