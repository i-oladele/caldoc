import { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { asEntered, HEMOGLOBIN, UREA } from '@/calculators/units';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));

export interface GlasgowBlatchfordInputs {
  ureaMmolL: number;
  hemoglobinGdL: number;
  sex: 'male' | 'female';
  systolicBP: number;
  heartRate: number;
  melena: boolean;
  syncope: boolean;
  liverDisease: boolean;
  heartFailure: boolean;
}

export function glasgowBlatchfordScore(i: GlasgowBlatchfordInputs): number {
  let score = 0;

  if (i.ureaMmolL >= 25) score += 6;
  else if (i.ureaMmolL >= 10) score += 4;
  else if (i.ureaMmolL >= 8) score += 3;
  else if (i.ureaMmolL >= 6.5) score += 2;

  if (i.sex === 'male') {
    if (i.hemoglobinGdL < 10) score += 6;
    else if (i.hemoglobinGdL < 12) score += 3;
    else if (i.hemoglobinGdL < 13) score += 1;
  } else {
    if (i.hemoglobinGdL < 10) score += 6;
    else if (i.hemoglobinGdL < 12) score += 1;
  }

  if (i.systolicBP < 90) score += 3;
  else if (i.systolicBP < 100) score += 2;
  else if (i.systolicBP < 110) score += 1;

  if (i.heartRate >= 100) score += 1;
  if (i.melena) score += 1;
  if (i.syncope) score += 2;
  if (i.liverDisease) score += 2;
  if (i.heartFailure) score += 2;

  return score;
}

export const glasgowBlatchfordConfig: CalculatorConfig = {
  id: 'glasgow-blatchford',
  name: 'Glasgow-Blatchford Score',
  description: 'Identifies upper GI bleeding patients at very low risk who may not need hospital-based intervention.',
  category: 'gastroenterology',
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
      id: 'bloodUrea',
      label: 'Blood urea',
      min: 0.5,
      max: 150,
      units: UREA,
      type: 'number',
      placeholder: 'Enter value',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'hemoglobin',
      min: 2,
      max: 25,
      units: HEMOGLOBIN,
      type: 'number',
      label: 'Hemoglobin',
      placeholder: 'Enter hemoglobin',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'systolicBP',
      min: 30,
      max: 300,
      type: 'number',
      label: 'Systolic Blood Pressure',
      placeholder: 'Enter systolic BP',
      unit: 'mmHg',
      keyboardType: 'number-pad',
    },
    {
      id: 'heartRate',
      min: 20,
      max: 300,
      type: 'number',
      label: 'Heart Rate',
      placeholder: 'Enter heart rate',
      unit: 'bpm',
      keyboardType: 'number-pad',
    },
    { id: 'melena', type: 'checkbox', label: 'Presented with melena' },
    { id: 'syncope', type: 'checkbox', label: 'Presented with syncope' },
    { id: 'liverDisease', type: 'checkbox', label: 'Hepatic disease (known history, or clinical and laboratory evidence)' },
    { id: 'heartFailure', type: 'checkbox', label: 'Cardiac failure (known history, or clinical and echocardiographic evidence)' }
  ],
  calculate: (values: CalculatorValues) => {
    // The published BUN (mg/dL) bands are the urea bands × 2.8, so BUN is converted with exactly 2.8.
    const urea = asEntered(values, 'bloodUrea', UREA);
    const ureaMmolL = urea.unit === 'mg/dL' ? urea.value / 2.8 : urea.value;

    const score = glasgowBlatchfordScore({
      ureaMmolL,
      hemoglobinGdL: num(values.hemoglobin),
      sex: values.sex === 'female' ? 'female' : 'male',
      systolicBP: num(values.systolicBP),
      heartRate: num(values.heartRate),
      melena: values.melena === true,
      syncope: values.syncope === true,
      liverDisease: values.liverDisease === true,
      heartFailure: values.heartFailure === true
    });

    let summary: string;
    let status: CalculationStatus;
    if (score <= 1) {
      summary = 'Very low risk: may be suitable for outpatient management if clinically appropriate (score ≤1).';
      status = 'success';
    } else if (score < 7) {
      summary = 'Not low risk: hospital assessment is advised.';
      status = 'warning';
    } else {
      summary = 'Not low risk: a score of 7 or more best predicted the need for endoscopic treatment (Stanley 2017).';
      status = 'danger';
    }

    return {
      result: score,
      status,
      interpretation: `Glasgow-Blatchford Score: ${score} (range 0–23)\n${summary}`
    };
  },
  formula: 'Blood urea (mmol/L): 6.5–<8: 2; 8–<10: 3; 10–<25: 4; ≥25: 6\n' +
    '(BUN in mg/dL is converted to urea in mmol/L by dividing by 2.8)\n\n' +
    'Hemoglobin (g/dL), men: 12–<13: 1; 10–<12: 3; <10: 6\n' +
    'Hemoglobin (g/dL), women: 10–<12: 1; <10: 6\n\n' +
    'Systolic BP (mmHg): 100–109: 1; 90–99: 2; <90: 3\n\n' +
    'Other markers: pulse ≥100/min: 1; melena: 1; syncope: 2; hepatic disease: 2; cardiac failure: 2\n\n' +
    'Interpretation: a score of 0–1 identifies very low-risk patients who may be managed as outpatients (ACG 2021; Stanley 2017). A score of ≥7 was the best threshold for predicting endoscopic treatment (Stanley 2017).',
  references: [
    'Blatchford O, Murray WR, Blatchford M. A risk score to predict need for treatment for upper-gastrointestinal haemorrhage. Lancet. 2000;356(9238):1318-1321.',
    'Stanley AJ, Laine L, Dalton HR, et al. Comparison of risk scoring systems for patients presenting with upper gastrointestinal bleeding: international multicentre prospective study. BMJ. 2017;356:i6432.',
    'Laine L, Barkun AN, Saltzman JR, Martel M, Leontiadis GI. ACG Clinical Guideline: Upper Gastrointestinal and Ulcer Bleeding. Am J Gastroenterol. 2021;116(5):899-917.'
  ],
  resultUnit: 'points'
};

export default glasgowBlatchfordConfig;
