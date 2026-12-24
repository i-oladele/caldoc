import { scoreCalculator } from '@/calculators/score';

export const rcriConfig = scoreCalculator({
  id: 'rcri',
  name: 'Revised Cardiac Risk Index (Lee)',
  description: 'Risk of a major cardiac complication after non-cardiac surgery.',
  category: 'surgery',
  items: [
    { id: 'surgery', label: 'High-risk surgery', hint: 'Inside the abdomen or chest, or vascular above the groin.', points: 1 },
    { id: 'ischaemic', label: 'Ischaemic heart disease', points: 1 },
    { id: 'failure', label: 'Heart failure', points: 1 },
    { id: 'cerebrovascular', label: 'Previous stroke or TIA', points: 1 },
    { id: 'insulin', label: 'Diabetes treated with insulin', points: 1 },
    { id: 'creatinine', label: 'Creatinine above 2.0 mg/dL (177 µmol/L)', points: 1 },
  ],
  bands: [
    { min: 0, label: 'About 3.9% risk', detail: 'Usually go ahead without further cardiac tests.', status: 'success' },
    { min: 1, label: 'About 6.0% risk', detail: 'Consider exercise tolerance and an ECG. Consider troponin after surgery.', status: 'warning' },
    { min: 2, label: 'About 10% risk', detail: 'Optimise medical treatment, consider a cardiology opinion, and check troponin for 48 to 72 hours after surgery.', status: 'danger' },
    { min: 3, label: 'About 15% risk', detail: 'Optimise medical treatment, get a cardiology opinion, and check troponin for 48 to 72 hours after surgery.', status: 'danger' },
  ],
  note: 'Risk of infarction, cardiac arrest or death within 30 days, from pooled later studies. The original 1999 figures were lower (0.4, 0.9, 6.6 and 11% or more). Do not delay emergency surgery for the score.',
  resultUnit: 'points (0-6)',
  references: [
    'Lee TH, Marcantonio ER, Mangione CM, et al. Derivation and prospective validation of a simple index for prediction of cardiac risk of major noncardiac surgery. Circulation. 1999;100(10):1043-1049.',
    'Duceppe E, Parlow J, MacDonald P, et al. Canadian Cardiovascular Society guidelines on perioperative cardiac risk assessment and management for patients who undergo noncardiac surgery. Can J Cardiol. 2017;33(1):17-32.',
  ],
});

export default rcriConfig;
