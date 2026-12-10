import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { ALBUMIN } from '@/calculators/units';
import { num } from '@/calculators/form';

export const correctedAnionGapConfig: CalculatorConfig = {
  id: 'corrected-anion-gap',
  name: 'Anion Gap Corrected for Albumin',
  description: 'More accurate metabolic acidosis evaluation adjusting for low albumin.',
  category: 'metabolism',
  fields: [
    {
      id: 'sodium',
      min: 100,
      max: 200,
      unit: 'mmol/L',
      label: 'Sodium (Na⁺)',
      type: 'number',
      placeholder: 'Enter sodium level',
    },
    {
      id: 'chloride',
      min: 50,
      max: 150,
      unit: 'mmol/L',
      label: 'Chloride (Cl⁻)',
      type: 'number',
      placeholder: 'Enter chloride level',
    },
    {
      id: 'bicarbonate',
      min: 1,
      max: 60,
      unit: 'mmol/L',
      label: 'Bicarbonate (HCO₃⁻)',
      type: 'number',
      placeholder: 'Enter bicarbonate level',
    },
    {
      id: 'albumin',
      min: 0.5,
      max: 7,
      units: ALBUMIN,
      label: 'Albumin',
      type: 'number',
      placeholder: 'Enter albumin level',
    }
  ],
  calculate: (values: CalculatorValues) => {
    const sodium = num(values, 'sodium');
    const chloride = num(values, 'chloride');
    const bicarbonate = num(values, 'bicarbonate');
    const albumin = num(values, 'albumin');
    
    // Standard anion gap calculation
    const anionGap = sodium - (chloride + bicarbonate);
    
    // Correction factor for albumin (normal albumin is 4.4 g/dL)
    const correctionFactor = (4.4 - albumin) * 2.5;
    
    // Corrected anion gap
    const correctedAnionGap = anionGap + correctionFactor;
    
    // Interpretation with status
    let interpretation = '';
    let status: 'success' | 'warning' | 'danger' = 'success';
    
    if (correctedAnionGap > 16) {
      interpretation = 'Markedly Elevated Corrected Anion Gap - Suggests significant metabolic acidosis';
      status = 'danger';
    } else if (correctedAnionGap > 12) {
      interpretation = 'Elevated Corrected Anion Gap - Metabolic acidosis present';
      status = 'warning';
    } else if (correctedAnionGap >= 8) {
      interpretation = 'Normal Corrected Anion Gap - No significant acid-base disturbance detected';
      status = 'success';
    } else if (correctedAnionGap > 4) {
      interpretation = 'Low Normal Corrected Anion Gap - Consider hypoalbuminemia';
      status = 'warning';
    } else {
      interpretation = 'Low Corrected Anion Gap - Consider hypoalbuminemia, hypercalcemia, or other conditions';
      status = 'warning';
    }
    
    return {
      result: parseFloat(correctedAnionGap.toFixed(1)),
      interpretation: `Corrected Anion Gap: ${correctedAnionGap.toFixed(1)} mEq/L\n${interpretation}`,
      status
    };
  },
  formula: 'Corrected Anion Gap = (Na⁺ - Cl⁻ - HCO₃⁻) + 2.5 × (4.4 - [Albumin])',
  references: [
    'Figge J, Jabor A, Kazda A, Fencl V. Anion gap and hypoalbuminemia. Crit Care Med. 1998;26(11):1807-1810.',
    'Kraut JA, Madias NE. Serum anion gap: its uses and limitations in clinical medicine. Clin J Am Soc Nephrol. 2007;2(1):162-174.'
  ],
  resultUnit: 'mEq/L'
};
