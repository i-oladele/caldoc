import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { CREATININE } from '@/calculators/units';
import { num } from '@/calculators/form';

export const creatinineClearanceConfig: CalculatorConfig = {
  id: 'creatinine-clearance',
  name: 'Creatinine Clearance',
  description: 'Estimates the glomerular filtration rate (GFR) to assess kidney function using the Cockcroft-Gault formula.',
  category: 'nephrology',
  fields: [
    {
      id: 'age',
      min: 18,
      max: 120,
      type: 'number',
      label: 'Age',
      placeholder: 'Enter age (years)',
      unit: 'years',
      keyboardType: 'number-pad',
    },
    {
      id: 'weight',
      min: 20,
      max: 300,
      type: 'number',
      label: 'Weight',
      placeholder: 'Enter weight (kg)',
      unit: 'kg',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'creatinine',
      min: 0.1,
      max: 25,
      units: CREATININE,
      type: 'number',
      label: 'Serum Creatinine',
      placeholder: 'Enter creatinine value',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'gender',
      type: 'select',
      label: 'Gender',
      placeholder: 'Select gender',
      unit: '',
      keyboardType: 'default',
      options: [
        { label: 'Male', value: 'male' },
        { label: 'Female', value: 'female' }
      ]
    }
  ],
  calculate: (values: CalculatorValues) => {
    const age = num(values, 'age');
    const weight = num(values, 'weight');
    const creatinine = num(values, 'creatinine');
    const gender = values.gender as string;
    
    // CCr = (140 - age) × weight / (72 × SCr in mg/dL) [× 0.85 if female]; µmol/L is converted first.
    let cc = (140 - age) * weight / (72 * creatinine);
    if (gender === 'female') {
      cc *= 0.85;
    }
    
    let interpretation = '';
    if (gender === 'male') {
      if (cc < 60) {
        interpretation = 'Chronic Kidney Disease';
      } else if (cc < 90) {
        interpretation = 'Mildly Reduced';
      } else {
        interpretation = 'Normal';
      }
    } else {
      if (cc < 45) {
        interpretation = 'Chronic Kidney Disease';
      } else if (cc < 70) {
        interpretation = 'Mildly Reduced';
      } else {
        interpretation = 'Normal';
      }
    }
    
    return {
      result: Math.round(cc * 100) / 100,
      interpretation,
      status: cc < 60 ? 'danger' : cc < 90 ? 'warning' : 'success',
      resultUnit: 'mL/min'
    };
  },
  formula: 'Cockcroft-Gault Equation:\nFor mg/dL:\n  Male: CCr = (140 - Age) × Weight / (72 × SCr)\n  Female: CCr = (140 - Age) × Weight × 0.85 / (72 × SCr)\n\nFor µmol/L:\n  Male: CCr = (140 - Age) × Weight × 1.23 / SCr\n  Female: CCr = (140 - Age) × Weight × 1.04 / SCr',
  references: [
    'Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron. 1976;16(1):31-41.'
  ],
  resultUnit: 'mL/min'
};

export default creatinineClearanceConfig;
