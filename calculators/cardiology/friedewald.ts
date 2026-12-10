import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { CHOLESTEROL, TRIGLYCERIDES } from '@/calculators/units';
import { num } from '@/calculators/form';

export const friedewaldConfig: CalculatorConfig = {
  id: 'friedewald',
  name: 'Friedewald Formula',
  description: 'Estimates LDL cholesterol level from lipid panel.',
  category: 'cardiology',
  fields: [
    {
      id: 'totalCholesterol',
      min: 50,
      max: 1000,
      units: CHOLESTEROL,
      label: 'Total Cholesterol',
      type: 'number',
      placeholder: 'Enter total cholesterol (mg/dL)',
    },
    {
      id: 'hdl',
      min: 5,
      max: 200,
      units: CHOLESTEROL,
      label: 'HDL Cholesterol',
      type: 'number',
      placeholder: 'Enter HDL cholesterol (mg/dL)',
    },
    {
      id: 'triglycerides',
      min: 10,
      max: 5000,
      units: TRIGLYCERIDES,
      label: 'Triglycerides',
      type: 'number',
      placeholder: 'Enter triglycerides (mg/dL)',
    }
  ],
  validate: (values: CalculatorValues): Record<string, string> | null => {
    if (num(values, 'triglycerides') > 400) {
      return { triglycerides: 'The Friedewald formula is not valid when triglycerides are above 400 mg/dL (4.5 mmol/L).' };
    }
    if (num(values, 'hdl') >= num(values, 'totalCholesterol')) {
      return { hdl: 'HDL cholesterol must be lower than total cholesterol.' };
    }
    return null;
  },
  calculate: (values: CalculatorValues) => {
    const totalChol = num(values, 'totalCholesterol');
    const hdl = num(values, 'hdl');
    const trigs = num(values, 'triglycerides');
    
    // Calculate LDL using the Friedewald formula
    // LDL = Total Cholesterol - HDL - (Triglycerides/5)
    // Note: This formula is less accurate when triglycerides > 400 mg/dL
    const ldl = totalChol - hdl - (trigs / 5);
    
    let interpretation = '';
    let status: 'success' | 'warning' | 'danger' = 'success';
    
    if (ldl < 100) {
      interpretation = 'Optimal';
      status = 'success';  // Green
    } else if (ldl < 130) {
      interpretation = 'Near optimal/above optimal';
      status = 'warning';  // Yellow
    } else if (ldl < 160) {
      interpretation = 'Borderline high';
      status = 'warning';  // Yellow
    } else if (ldl < 190) {
      interpretation = 'High';
      status = 'danger';   // Red
    } else {
      interpretation = 'Very high';
      status = 'danger';   // Red
    }
    
    return {
      ...(values.totalCholesterolUnit === 'mmol/L'
        ? { result: Math.round((ldl / 38.67) * 100) / 100, resultUnit: 'mmol/L' }
        : { result: parseFloat(ldl.toFixed(1)) }),
      interpretation: `${interpretation} (NCEP ATP III category)`,
      status,
    };
  },
  formula: 'LDL = Total Cholesterol - HDL - (Triglycerides/5)\n\nLDL Cholesterol Categories (mg/dL):\n- <100: Optimal (Green)\n- 100-129: Near optimal/Above optimal (Yellow)\n- 130-159: Borderline high (Yellow)\n- 160-189: High (Red)\n- ≥190: Very high (Red)',
  references: [
    'Friedewald WT, Levy RI, Fredrickson DS. Estimation of the concentration of low-density lipoprotein cholesterol in plasma, without use of the preparative ultracentrifuge. Clin Chem. 1972;18(6):499-502.',
    'National Cholesterol Education Program (NCEP) Expert Panel on Detection, Evaluation, and Treatment of High Blood Cholesterol in Adults (Adult Treatment Panel III). Third Report of the National Cholesterol Education Program (NCEP) Expert Panel on Detection, Evaluation, and Treatment of High Blood Cholesterol in Adults (Adult Treatment Panel III) final report. Circulation. 2002;106(25):3143-3421.'
  ],
  resultUnit: 'mg/dL'
};
