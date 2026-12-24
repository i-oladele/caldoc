import { scoreCalculator } from '@/calculators/score';

export const abcd2Config = scoreCalculator({
  id: 'abcd2',
  name: 'ABCD² Score (TIA)',
  description: 'Early risk of stroke after a transient ischaemic attack.',
  category: 'neurology',
  items: [
    { id: 'age', label: 'Age 60 or over', points: 1 },
    { id: 'pressure', label: 'BP 140/90 mmHg or more at first assessment', hint: 'Either systolic or diastolic.', points: 1 },
    { id: 'features', label: 'Clinical features', options: [['One-sided weakness', 2], ['Speech disturbance without weakness', 1], ['Other', 0]] },
    { id: 'duration', label: 'Duration', options: [['60 minutes or more', 2], ['10 to 59 minutes', 1], ['Under 10 minutes', 0]] },
    { id: 'diabetes', label: 'Diabetes', points: 1 },
  ],
  bands: [
    { min: 0, label: 'Low: about 1% stroke risk in 2 days', detail: 'Still needs assessment within days.', status: 'success' },
    { min: 4, label: 'Moderate: about 4% stroke risk in 2 days', detail: 'Assess today, with brain imaging, ECG and carotid ultrasound.', status: 'warning' },
    { min: 6, label: 'High: about 8% stroke risk in 2 days', detail: 'Admit or assess today, with brain imaging, ECG and carotid ultrasound.', status: 'danger' },
  ],
  note: 'Current guidelines advise urgent assessment of every TIA, not on the score alone: it can miss atrial fibrillation and carotid stenosis. Once haemorrhage is excluded, start antiplatelet treatment without delay.',
  resultUnit: 'points (0-7)',
  references: [
    'Johnston SC, Rothwell PM, Nguyen-Huynh MN, et al. Validation and refinement of scores to predict very early stroke risk after transient ischaemic attack. Lancet. 2007;369(9558):283-292.',
  ],
});

export default abcd2Config;
