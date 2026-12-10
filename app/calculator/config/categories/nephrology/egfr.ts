import { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));

const UMOL_PER_MG_DL = 88.4;

/**
 * CKD-EPI 2021 creatinine equation (race-free), in mL/min/1.73m².
 * Inker LA, et al. N Engl J Med. 2021;385:1737-49.
 */
export function ckdEpi2021(creatinineMgDl: number, age: number, sex: 'male' | 'female'): number {
  const female = sex === 'female';
  const kappa = female ? 0.7 : 0.9;
  const alpha = female ? -0.241 : -0.302;
  const ratio = creatinineMgDl / kappa;
  return 142 *
    Math.pow(Math.min(ratio, 1), alpha) *
    Math.pow(Math.max(ratio, 1), -1.2) *
    Math.pow(0.9938, age) *
    (female ? 1.012 : 1);
}

export const egfrConfig: CalculatorConfig = {
  id: 'egfr',
  name: 'Estimated GFR (eGFR, CKD-EPI 2021)',
  description: 'Estimates kidney function from serum creatinine, age and sex using the race-free CKD-EPI 2021 equation.',
  category: 'Nephrology',
  fields: [
    {
      id: 'age',
      type: 'number',
      label: 'Age',
      placeholder: 'Enter age',
      unit: 'years',
      keyboardType: 'number-pad',
      min: 18,
      max: 120
    },
    {
      id: 'sex',
      type: 'radio',
      label: 'Sex',
      options: [
        { label: 'Male', value: 'male' },
        { label: 'Female', value: 'female' }
      ]
    },
    {
      id: 'creatinine',
      type: 'number',
      label: 'Serum Creatinine',
      placeholder: 'Enter creatinine',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'creatinineUnit',
      type: 'radio',
      label: 'Creatinine Unit',
      options: [
        { label: 'mg/dL', value: 'mg/dL' },
        { label: 'µmol/L', value: 'umol/L' }
      ]
    }
  ],
  validate: (values: CalculatorValues) => {
    const age = num(values.age);
    const creatinine = num(values.creatinine);
    const unit = values.creatinineUnit;
    const errors: Record<string, string> = {};

    if (isNaN(age) || age < 18 || age > 120) {
      errors.age = 'Age must be between 18 and 120 years (CKD-EPI is for adults)';
    }
    if (values.sex !== 'male' && values.sex !== 'female') {
      errors.sex = 'Please select sex';
    }
    if (unit !== 'mg/dL' && unit !== 'umol/L') {
      errors.creatinineUnit = 'Please select the creatinine unit';
    }
    if (isNaN(creatinine) || creatinine <= 0) {
      errors.creatinine = 'Creatinine must be a positive number';
    } else if (unit === 'mg/dL' && (creatinine < 0.1 || creatinine > 25)) {
      errors.creatinine = 'Creatinine must be between 0.1 and 25 mg/dL. If your lab reports µmol/L, select µmol/L.';
    } else if (unit === 'umol/L' && (creatinine < 9 || creatinine > 2200)) {
      errors.creatinine = 'Creatinine must be between 9 and 2200 µmol/L. If your lab reports mg/dL, select mg/dL.';
    }

    return Object.keys(errors).length > 0 ? errors : null;
  },
  calculate: (values: CalculatorValues) => {
    const age = num(values.age);
    const sex = values.sex === 'female' ? 'female' : 'male';
    const entered = num(values.creatinine);
    const creatinineMgDl = values.creatinineUnit === 'umol/L' ? entered / UMOL_PER_MG_DL : entered;

    const egfr = Math.round(ckdEpi2021(creatinineMgDl, age, sex));

    let category: string;
    let status: CalculationStatus;
    if (egfr >= 90) {
      category = 'G1: normal or high';
      status = 'success';
    } else if (egfr >= 60) {
      category = 'G2: mildly decreased';
      status = 'success';
    } else if (egfr >= 45) {
      category = 'G3a: mildly to moderately decreased';
      status = 'warning';
    } else if (egfr >= 30) {
      category = 'G3b: moderately to severely decreased';
      status = 'warning';
    } else if (egfr >= 15) {
      category = 'G4: severely decreased';
      status = 'danger';
    } else {
      category = 'G5: kidney failure';
      status = 'danger';
    }

    return {
      result: egfr,
      status,
      interpretation:
        `eGFR: ${egfr} mL/min/1.73m²\n` +
        `GFR category ${category}\n\n` +
        'G1 and G2 indicate CKD only with other markers of kidney damage (such as albuminuria) present for more than 3 months.\n' +
        'Not valid when creatinine is changing rapidly, for example in acute kidney injury.'
    };
  },
  formula: 'CKD-EPI 2021 creatinine equation (race-free):\n' +
           'eGFR = 142 × min(Scr/κ, 1)^α × max(Scr/κ, 1)^−1.200 × 0.9938^Age × 1.012 [if female]\n\n' +
           '• Scr = serum creatinine in mg/dL (µmol/L ÷ 88.4)\n' +
           '• κ = 0.7 (female) or 0.9 (male)\n' +
           '• α = −0.241 (female) or −0.302 (male)\n\n' +
           'GFR categories (KDIGO): G1 ≥90, G2 60–89, G3a 45–59, G3b 30–44, G4 15–29, G5 <15 mL/min/1.73m².',
  references: [
    'Inker LA, Eneanya ND, Coresh J, et al. New Creatinine- and Cystatin C-Based Equations to Estimate GFR without Race. N Engl J Med. 2021;385(19):1737-1749.',
    'Kidney Disease: Improving Global Outcomes (KDIGO) CKD Work Group. KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease. Kidney Int. 2024;105(4S):S117-S314.'
  ],
  resultUnit: 'mL/min/1.73m²'
};

export default egfrConfig;
