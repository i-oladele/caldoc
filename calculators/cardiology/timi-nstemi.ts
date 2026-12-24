import { scoreCalculator } from '@/calculators/score';

export const timiNstemiConfig = scoreCalculator({
  id: 'timi-nstemi',
  name: 'TIMI Score (UA/NSTEMI)',
  description: '14-day risk in unstable angina and non-ST-elevation infarction.',
  category: 'cardiology',
  items: [
    { id: 'age', label: 'Age 65 or over', points: 1 },
    { id: 'riskFactors', label: 'Three or more coronary risk factors', hint: 'Family history, hypertension, high cholesterol, diabetes, current smoking.', points: 1 },
    { id: 'stenosis', label: 'Known coronary stenosis of 50% or more', points: 1 },
    { id: 'aspirin', label: 'Aspirin use in the last 7 days', points: 1 },
    { id: 'angina', label: 'Two or more episodes of angina in 24 hours', points: 1 },
    { id: 'st', label: 'ST deviation of 0.5 mm or more', points: 1 },
    { id: 'markers', label: 'Raised cardiac markers', points: 1 },
  ],
  bands: [
    { min: 0, label: 'Low: about 5% risk', detail: 'Medical treatment and risk-factor control; stress testing or imaging before or soon after discharge.', status: 'success' },
    { min: 2, label: 'Low: about 8% risk', detail: 'Medical treatment and risk-factor control; stress testing or imaging before or soon after discharge.', status: 'success' },
    { min: 3, label: 'Intermediate: about 13% risk', detail: 'Consider an early invasive approach.', status: 'warning' },
    { min: 4, label: 'Intermediate: about 20% risk', detail: 'Consider an early invasive approach.', status: 'warning' },
    { min: 5, label: 'High: about 26% risk', detail: 'An early invasive approach is favoured, with full antithrombotic treatment.', status: 'danger' },
    { min: 6, label: 'High: about 41% risk', detail: 'An early invasive approach is favoured, with full antithrombotic treatment.', status: 'danger' },
  ],
  note: 'Risk is of death, new or recurrent infarction, or severe ischaemia needing urgent revascularisation, within 14 days.',
  resultUnit: 'points (0-7)',
  references: [
    'Antman EM, Cohen M, Bernink PJ, et al. The TIMI risk score for unstable angina/non-ST elevation MI: a method for prognostication and therapeutic decision making. JAMA. 2000;284(7):835-842.',
  ],
});

export default timiNstemiConfig;
