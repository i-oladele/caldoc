import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { CREATININE, URINE_CREATININE } from '@/calculators/units';
import { num } from '@/calculators/form';

export const fenConfig: CalculatorConfig = {
  id: 'fen',
  name: 'Fractional Excretion of Sodium (FENa)',
  description: 'Calculates the fractional excretion of sodium, which helps differentiate between prerenal disease and acute tubular necrosis in the evaluation of acute kidney injury.',
  category: 'nephrology',
  resultUnit: '%',
  fields: [
    {
      id: 'urineSodium',
      min: 1,
      max: 300,
      unit: 'mmol/L',
      type: 'number',
      label: 'Urine Sodium',
      placeholder: 'Enter urine sodium (mEq/L)',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'serumSodium',
      min: 100,
      max: 200,
      unit: 'mmol/L',
      type: 'number',
      label: 'Serum Sodium',
      placeholder: 'Enter serum sodium (mEq/L)',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'urineCreatinine',
      min: 1,
      max: 1000,
      units: URINE_CREATININE,
      type: 'number',
      label: 'Urine Creatinine',
      placeholder: 'Enter urine creatinine (mg/dL)',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'serumCreatinine',
      min: 0.1,
      max: 25,
      units: CREATININE,
      type: 'number',
      label: 'Serum Creatinine',
      placeholder: 'Enter serum creatinine (mg/dL)',
      keyboardType: 'decimal-pad',
    }
  ],
  calculate: (values: CalculatorValues) => {
    const urineNa = num(values, 'urineSodium');
    const serumNa = num(values, 'serumSodium');
    const urineCr = num(values, 'urineCreatinine');
    const serumCr = num(values, 'serumCreatinine');
    const fen = ((urineNa / serumNa) / (urineCr / serumCr)) * 100;
    
    let interpretation = '';
    if (fen < 1) {
      interpretation = 'Prerenal AKI (likely)';
    } else if (fen <= 2) {
      interpretation = 'Prerenal AKI (possible)';
    } else {
      interpretation = 'Intrinsic AKI';
    }
    
    return {
      result: parseFloat(fen.toFixed(1)),
      interpretation
    };
  },
  formula: 'FENa = ((Urine Na / Serum Na) / (Urine Cr / Serum Cr)) × 100',
  references: [
    'Espinel CH. The FENa test. Use in the differential diagnosis of acute renal failure. JAMA. 1976;236(6):579-581.'
  ],
};

export default fenConfig;
