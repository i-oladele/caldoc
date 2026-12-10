import { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { CHOLESTEROL } from '@/calculators/units';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));

export interface ReynoldsInputs {
  sex: 'male' | 'female';
  age: number;
  systolicBP: number;
  totalCholesterol: number; // mg/dL
  hdlCholesterol: number; // mg/dL
  hsCRP: number; // mg/L
  smoker: boolean;
  familyHistory: boolean; // parent with MI before age 60
}

/**
 * 10-year cardiovascular risk (%) from the Reynolds Risk Score.
 * Women: Ridker et al., JAMA 2007;297:611-619 (model B, non-diabetic form).
 * Men: Ridker et al., Circulation 2008;118:2243-2251 (appendix C).
 */
export function reynoldsRisk(i: ReynoldsInputs): number {
  if (i.sex === 'female') {
    const b = 0.0799 * i.age +
      3.137 * Math.log(i.systolicBP) +
      0.180 * Math.log(i.hsCRP) +
      1.382 * Math.log(i.totalCholesterol) -
      1.172 * Math.log(i.hdlCholesterol) +
      (i.smoker ? 0.818 : 0) +
      (i.familyHistory ? 0.438 : 0);
    return (1 - Math.pow(0.98634, Math.exp(b - 22.325))) * 100;
  }
  const b = 4.385 * Math.log(i.age) +
    2.607 * Math.log(i.systolicBP) +
    0.963 * Math.log(i.totalCholesterol) -
    0.772 * Math.log(i.hdlCholesterol) +
    (i.smoker ? 0.405 : 0) +
    0.102 * Math.log(i.hsCRP) +
    (i.familyHistory ? 0.541 : 0);
  return (1 - Math.pow(0.8990, Math.exp(b - 33.097))) * 100;
}

const yesNo = [
  { label: 'Yes', value: 'yes' },
  { label: 'No', value: 'no' }
];

export const reynoldsConfig: CalculatorConfig = {
  id: 'reynolds',
  name: 'Reynolds Risk Score',
  description: '10-year cardiovascular risk for adults without diabetes, including hs-CRP and parental history.',
  category: 'cardiology',
  fields: [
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
      id: 'age',
      min: 45,
      max: 99,
      type: 'number',
      label: 'Age',
      placeholder: 'Women 45+, men 50+',
      unit: 'years',
      keyboardType: 'number-pad',
    },
    {
      id: 'systolicBP',
      min: 70,
      max: 260,
      type: 'number',
      label: 'Systolic Blood Pressure',
      placeholder: 'Enter systolic BP',
      unit: 'mmHg',
      keyboardType: 'number-pad',
    },
    {
      id: 'totalCholesterol',
      min: 70,
      max: 500,
      units: CHOLESTEROL,
      type: 'number',
      label: 'Total Cholesterol',
      placeholder: 'Enter total cholesterol',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'hdlCholesterol',
      min: 10,
      max: 200,
      units: CHOLESTEROL,
      type: 'number',
      label: 'HDL Cholesterol',
      placeholder: 'Enter HDL cholesterol',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'hsCRP',
      min: 0.01,
      max: 50,
      type: 'number',
      label: 'hs-CRP',
      placeholder: 'Enter hs-CRP',
      unit: 'mg/L',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'smoker',
      type: 'radio',
      label: 'Current smoker',
      options: yesNo
    },
    {
      id: 'familyHistory',
      type: 'radio',
      label: 'Parent had a heart attack before age 60',
      options: yesNo
    }
  ],
  validate: (values: CalculatorValues) =>
    values.sex === 'male' && num(values.age) < 50
      ? { age: 'The score was derived in men aged 50 and over (women 45 and over).' }
      : null,
  calculate: (values: CalculatorValues) => {
    const crp = num(values.hsCRP);
    const risk = reynoldsRisk({
      sex: values.sex === 'male' ? 'male' : 'female',
      age: num(values.age),
      systolicBP: num(values.systolicBP),
      totalCholesterol: num(values.totalCholesterol),
      hdlCholesterol: num(values.hdlCholesterol),
      hsCRP: crp,
      smoker: values.smoker === 'yes',
      familyHistory: values.familyHistory === 'yes'
    });

    let band: string;
    let status: CalculationStatus;
    if (risk < 5) {
      band = 'Low (<5%)';
      status = 'success';
    } else if (risk < 10) {
      band = 'Low to moderate (5% to <10%)';
      status = 'warning';
    } else if (risk < 20) {
      band = 'Moderate to high (10% to <20%)';
      status = 'warning';
    } else {
      band = 'High (≥20%)';
      status = 'danger';
    }

    const notes = [
      `10-year risk of cardiovascular disease: ${risk.toFixed(1)}%`,
      `Risk band: ${band}`,
      '',
      'For adults without diabetes or known cardiovascular disease.'
    ];
    if (crp >= 10) {
      notes.push('hs-CRP of 10 mg/L or more may reflect acute inflammation; consider repeating the test.');
    }

    return {
      result: Math.round(risk * 10) / 10,
      status,
      interpretation: notes.join('\n')
    };
  },
  formula: '10-year risk (%) = [1 − S₀^exp(B − constant)] × 100\n\n' +
    'Women (Ridker 2007): S₀ = 0.98634, constant = 22.325\n' +
    'B = 0.0799 × age + 3.137 × ln(SBP) + 0.180 × ln(hs-CRP) + 1.382 × ln(total cholesterol) − 1.172 × ln(HDL) + 0.818 (if current smoker) + 0.438 (if parental MI before 60)\n\n' +
    'Men (Ridker 2008): S₀ = 0.8990, constant = 33.097\n' +
    'B = 4.385 × ln(age) + 2.607 × ln(SBP) + 0.963 × ln(total cholesterol) − 0.772 × ln(HDL) + 0.405 (if current smoker) + 0.102 × ln(hs-CRP) + 0.541 (if parental MI before 60)\n\n' +
    'Units: SBP in mmHg, cholesterol in mg/dL, hs-CRP in mg/L. The women\'s model adds 0.134 × HbA1c for women with diabetes; this calculator is for people without diabetes.',
  references: [
    'Ridker PM, Buring JE, Rifai N, Cook NR. Development and validation of improved algorithms for the assessment of global cardiovascular risk in women: the Reynolds Risk Score. JAMA. 2007;297(6):611-619.',
    'Ridker PM, Paynter NP, Rifai N, Gaziano JM, Cook NR. C-reactive protein and parental history improve global cardiovascular risk prediction: the Reynolds Risk Score for men. Circulation. 2008;118(22):2243-2251.'
  ],
  resultUnit: '%'
};

export default reynoldsConfig;
