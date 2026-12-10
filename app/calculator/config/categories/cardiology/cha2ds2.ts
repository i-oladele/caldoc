import { CalculatorConfig } from '@/app/calculator/config/calculator';

export const cha2ds2Config: CalculatorConfig = {
  id: 'cha2ds2',
  name: 'CHADS₂ Score',
  description: 'Older stroke risk score for atrial fibrillation (Gage 2001), superseded by CHA₂DS₂-VASc for anticoagulation decisions.',
  category: 'Cardiology',
  fields: [
    {
      id: 'congestiveHF',
      type: 'checkbox',
      label: 'Congestive Heart Failure',
      description: 'Clinical or echocardiographic evidence of heart failure'
    },
    {
      id: 'hypertension',
      type: 'checkbox',
      label: 'Hypertension',
      description: 'History of hypertension or currently on antihypertensive medication'
    },
    {
      id: 'age',
      type: 'number',
      label: 'Age (years)',
      placeholder: 'Enter age',
      min: 0,
      max: 120,
      required: true
    },
    {
      id: 'diabetes',
      type: 'checkbox',
      label: 'Diabetes',
      description: 'Fasting glucose >125 mg/dL or treatment with oral hypoglycemic agent and/or insulin'
    },
    {
      id: 'strokeTIA',
      type: 'checkbox',
      label: 'Prior Stroke/TIA/Thromboembolism',
      description: 'History of stroke, TIA, or systemic embolism (2 points)'
    }
  ],
  validate: (values) => {
    // Only age is required as a number input
    if (!values.age || values.age === '') {
      return { age: 'Age is required' };
    }
    
    const age = Number(values.age);
    if (isNaN(age) || age < 0 || age > 120) {
      return { age: 'Please enter a valid age between 0 and 120' };
    }
    
    return null;
  },
  calculate: (values) => {
    let score = 0;
    const riskFactors = [];
    const age = Number(values.age);
    
    // C: Congestive heart failure (1 point)
    if (values.congestiveHF) {
      score += 1;
      riskFactors.push('Congestive heart failure');
    }
    
    // H: Hypertension (1 point)
    if (values.hypertension) {
      score += 1;
      riskFactors.push('Hypertension');
    }
    
    // A: Age ≥75 years (1 point)
    if (age >= 75) {
      score += 1;
      riskFactors.push('Age ≥75 years');
    }
    
    // D: Diabetes (1 point)
    if (values.diabetes) {
      score += 1;
      riskFactors.push('Diabetes');
    }
    
    // S: Stroke/TIA/Thromboembolism (2 points)
    if (values.strokeTIA) {
      score += 2;
      riskFactors.push('Prior stroke/TIA/thromboembolism');
    }
    
    // Stroke rate per 100 patient-years without antithrombotic therapy (Gage et al., JAMA 2001)
    const strokeRate = [1.9, 2.8, 4.0, 5.9, 8.5, 12.5, 18.2][Math.min(score, 6)];
    const status: 'success' | 'warning' | 'danger' = score === 0 ? 'success' : score <= 2 ? 'warning' : 'danger';

    return {
      result: score,
      status,
      interpretation:
        `CHADS₂ score: ${score}\n` +
        `Stroke rate without antithrombotic therapy: ${strokeRate.toFixed(1)} per 100 patient-years (Gage 2001)\n\n` +
        `Risk factors: ${riskFactors.length > 0 ? riskFactors.join(', ') : 'None'}\n\n` +
        'Current guidelines use CHA₂DS₂-VASc (or CHA₂DS₂-VA) to decide on anticoagulation; use that score for treatment decisions.'
    };
  },
  formula: 'CHADS₂ (0–6 points):\n• Congestive heart failure: 1\n• Hypertension: 1\n• Age ≥75 years: 1\n• Diabetes mellitus: 1\n• Prior stroke, TIA or thromboembolism: 2\n\nStroke rate per 100 patient-years without antithrombotic therapy (Gage 2001): 0: 1.9; 1: 2.8; 2: 4.0; 3: 5.9; 4: 8.5; 5: 12.5; 6: 18.2',
  references: [
    'Gage BF, Waterman AD, Shannon W, et al. Validation of clinical classification schemes for predicting stroke: results from the National Registry of Atrial Fibrillation. JAMA. 2001;285(22):2864-2870.',
    'January CT, Wann LS, Calkins H, et al. 2019 AHA/ACC/HRS Focused Update of the 2014 AHA/ACC/HRS Guideline for the Management of Patients With Atrial Fibrillation. J Am Coll Cardiol. 2019;74(1):104-132.'
  ],
  resultUnit: 'points'
};
