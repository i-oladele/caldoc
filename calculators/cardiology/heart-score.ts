import { scoreCalculator } from '@/calculators/score';

export const heartScoreConfig = scoreCalculator({
  id: 'heart-score',
  name: 'HEART Score (Chest Pain)',
  description: 'Risk of a major cardiac event within 6 weeks in adults with chest pain.',
  category: 'cardiology',
  items: [
    { id: 'history', label: 'History', options: [['Slightly suspicious', 0], ['Moderately suspicious', 1], ['Highly suspicious', 2]] },
    { id: 'ecg', label: 'ECG', options: [['Normal', 0], ['Non-specific repolarisation change', 1], ['Significant ST deviation', 2]] },
    { id: 'age', label: 'Age', options: [['Under 45', 0], ['45 to 64', 1], ['65 or over', 2]] },
    {
      id: 'riskFactors',
      label: 'Risk factors',
      hint: 'Hypertension, high cholesterol, diabetes, obesity, smoking, family history.',
      options: [['None known', 0], ['1 or 2', 1], ['3 or more, or known atherosclerosis', 2]],
    },
    { id: 'troponin', label: 'Troponin', options: [['Normal', 0], ['1 to 3 times the limit', 1], ['Over 3 times the limit', 2]] },
  ],
  bands: [
    { min: 0, label: 'Low risk: about 1.7%', detail: 'Early discharge with follow-up is usually reasonable once troponin has been repeated.', status: 'success' },
    { min: 4, label: 'Moderate risk: about 17%', detail: 'Admit for observation, serial troponin and ECG, and further testing.', status: 'warning' },
    { min: 7, label: 'High risk: about 50%', detail: 'Treat as an acute coronary syndrome and involve cardiology early.', status: 'danger' },
  ],
  note: 'Not for ST-elevation infarction or unstable patients, who need treatment at once.',
  resultUnit: 'points (0-10)',
  references: [
    'Backus BE, Six AJ, Kelder JC, et al. A prospective validation of the HEART score for chest pain patients at the emergency department. Int J Cardiol. 2013;168(3):2153-2158.',
    'Six AJ, Backus BE, Kelder JC. Chest pain in the emergency room: value of the HEART score. Neth Heart J. 2008;16(6):191-196.',
  ],
});

export default heartScoreConfig;
