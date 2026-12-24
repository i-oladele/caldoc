import { scoreCalculator } from '@/calculators/score';

export const kampalaTraumaConfig = scoreCalculator({
  id: 'kampala-trauma',
  name: 'Kampala Trauma Score',
  description: 'Injury severity without scans or laboratory tests, made for African hospitals.',
  category: 'surgery',
  items: [
    { id: 'age', label: 'Age', options: [['5 to 55 years', 2], ['Under 5 or over 55', 1]] },
    { id: 'systolic', label: 'Systolic BP', options: [['Above 89 mmHg', 4], ['50 to 89 mmHg', 3], ['1 to 49 mmHg', 2], ['Undetectable', 1]] },
    { id: 'respiratoryRate', label: 'Respiratory rate', options: [['10 to 29/min', 3], ['30/min or more', 2], ['9/min or less', 1]] },
    { id: 'neurological', label: 'Neurological status', options: [['Alert', 4], ['Responds to voice', 3], ['Responds to pain', 2], ['Unresponsive', 1]] },
    { id: 'injuries', label: 'Serious injuries', hint: 'Injuries that would each need admission.', options: [['None', 3], ['One', 2], ['Two or more', 1]] },
  ],
  bands: [
    { min: 5, label: 'Severe injury', detail: 'Resuscitate now: airway, breathing, circulation. Call for surgical help and arrange blood, theatre or transfer.', status: 'danger' },
    { min: 11, label: 'Moderate injury', detail: 'Admit, monitor closely and score again. Look for hidden bleeding.', status: 'warning' },
    { min: 14, label: 'Mild injury', detail: 'Low risk of death. Complete the assessment, as injuries can declare themselves later.', status: 'success' },
  ],
  note: 'A lower score is worse. This is the 16-point version; a 10-point version also exists (9 to 10 mild, 7 to 8 moderate, 6 or less severe).',
  resultUnit: 'points (5-16)',
  references: [
    'Kobusingye OC, Lett RR. Hospital-based trauma registries in Uganda. J Trauma. 2000;48(3):498-502.',
    'Mengesha MG, Vella C, Adem EG, et al. Use of a trauma registry to drive improvement in the regional trauma network systems in Hawassa, Ethiopia. Eur J Orthop Surg Traumatol. 2023;33(3):541-546.',
  ],
});

export default kampalaTraumaConfig;
