import { scoreCalculator } from '@/calculators/score';

export const hasBledConfig = scoreCalculator({
  id: 'has-bled',
  name: 'HAS-BLED Score',
  description: 'Risk of major bleeding on anticoagulants in atrial fibrillation.',
  category: 'cardiology',
  items: [
    { id: 'hypertension', label: 'Uncontrolled hypertension', hint: 'Systolic BP above 160 mmHg.', points: 1 },
    { id: 'renal', label: 'Abnormal kidney function', hint: 'Dialysis, transplant, or creatinine 200 µmol/L (2.26 mg/dL) or more.', points: 1 },
    { id: 'liver', label: 'Abnormal liver function', hint: 'Cirrhosis, or bilirubin above 2 × with AST, ALT or ALP above 3 × the upper limit.', points: 1 },
    { id: 'stroke', label: 'Previous stroke', points: 1 },
    { id: 'bleeding', label: 'Previous major bleeding, or predisposition to it', hint: 'Including anaemia.', points: 1 },
    { id: 'inr', label: 'Labile INR', hint: 'On warfarin, with less than 60% of time in range.', points: 1 },
    { id: 'elderly', label: 'Age over 65', points: 1 },
    { id: 'drugs', label: 'Antiplatelet medicine or NSAID', points: 1 },
    { id: 'alcohol', label: 'Alcohol: 8 or more drinks a week', points: 1 },
  ],
  bands: [
    { min: 0, label: 'Low risk: about 1 major bleed per 100 patient-years', detail: 'Review the score regularly.', status: 'success' },
    { min: 2, label: 'Moderate risk: about 1.9 per 100 patient-years', detail: 'Correct what can be changed.', status: 'warning' },
    { min: 3, label: 'High risk: 3.7 or more per 100 patient-years', detail: 'Review the patient more often and correct what can be changed: blood pressure, NSAIDs, alcohol, INR control.', status: 'danger' },
  ],
  note: 'A high score is a reason to reduce risk, not to withhold anticoagulation: the benefit usually outweighs the bleeding risk.',
  resultUnit: 'points (0-9)',
  references: [
    'Pisters R, Lane DA, Nieuwlaat R, et al. A novel user-friendly score (HAS-BLED) to assess 1-year risk of major bleeding in patients with atrial fibrillation: the Euro Heart Survey. Chest. 2010;138(5):1093-1100.',
  ],
});

export default hasBledConfig;
