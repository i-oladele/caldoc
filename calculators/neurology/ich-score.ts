import { scoreCalculator } from '@/calculators/score';

export const ichScoreConfig = scoreCalculator({
  id: 'ich-score',
  name: 'ICH Score',
  description: '30-day mortality after spontaneous intracerebral haemorrhage.',
  category: 'neurology',
  items: [
    { id: 'gcs', label: 'Glasgow Coma Scale', options: [['13 to 15', 0], ['5 to 12', 1], ['3 to 4', 2]] },
    { id: 'volume', label: 'Volume of 30 mL or more', hint: 'Estimate on CT as length × width × height ÷ 2, in cm.', points: 1 },
    { id: 'ventricle', label: 'Blood in the ventricles', points: 1 },
    { id: 'infratentorial', label: 'Origin below the tentorium', points: 1 },
    { id: 'age', label: 'Age 80 or over', points: 1 },
  ],
  bands: [
    { min: 0, label: 'No deaths in the original study', detail: 'Stroke unit care, blood pressure control and reversal of anticoagulants.', status: 'success' },
    { min: 1, label: '30-day mortality about 13%', detail: 'Stroke unit care, blood pressure control and reversal of anticoagulants.', status: 'warning' },
    { min: 2, label: '30-day mortality about 26%', detail: 'Intensive or high-dependency care. Discuss with neurosurgery.', status: 'warning' },
    { min: 3, label: '30-day mortality about 72%', detail: 'Intensive care. Discuss with neurosurgery.', status: 'danger' },
    { min: 4, label: '30-day mortality about 97%', detail: 'Very poor outlook in the original study.', status: 'danger' },
    { min: 5, label: 'No survivors in the original study', detail: 'Very poor outlook in the original study.', status: 'danger' },
  ],
  note: 'Based on 152 patients in one US city. Do not use it alone to limit treatment: full care is advised for at least the first 24 to 48 hours.',
  resultUnit: 'points (0-6)',
  references: [
    'Hemphill JC 3rd, Bonovich DC, Besmertis L, Manley GT, Johnston SC. The ICH score: a simple, reliable grading scale for intracerebral hemorrhage. Stroke. 2001;32(4):891-897.',
  ],
});

export default ichScoreConfig;
