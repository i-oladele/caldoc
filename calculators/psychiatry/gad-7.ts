import { scoreCalculator } from '@/calculators/score';

const FREQUENCY: [string, number][] = [['Not at all', 0], ['Several days', 1], ['More than half the days', 2], ['Nearly every day', 3]];

export const gad7Config = scoreCalculator({
  id: 'gad-7',
  name: 'GAD-7 (Anxiety)',
  description: 'Screens for anxiety and grades its severity over the last 2 weeks.',
  category: 'psychiatry',
  items: [
    { id: 'nervous', label: 'Feeling nervous, anxious or on edge', options: FREQUENCY },
    { id: 'control', label: 'Not being able to stop or control worrying', options: FREQUENCY },
    { id: 'worry', label: 'Worrying too much about different things', options: FREQUENCY },
    { id: 'relaxing', label: 'Trouble relaxing', options: FREQUENCY },
    { id: 'restless', label: 'Being so restless that it is hard to sit still', options: FREQUENCY },
    { id: 'irritable', label: 'Becoming easily annoyed or irritable', options: FREQUENCY },
    { id: 'afraid', label: 'Feeling afraid as if something awful might happen', options: FREQUENCY },
  ],
  bands: [
    { min: 0, label: 'Minimal anxiety', detail: 'No treatment needed on this score alone.', status: 'success' },
    { min: 5, label: 'Mild anxiety', detail: 'Give information and support; repeat at follow-up.', status: 'success' },
    { min: 10, label: 'Moderate anxiety', detail: 'Assess further for generalised anxiety, panic, social anxiety and post-traumatic stress disorders.', status: 'warning' },
    { min: 15, label: 'Severe anxiety', detail: 'Active treatment is probably needed: psychological treatment, medication or both.', status: 'danger' },
  ],
  note: 'A screening tool, not a diagnosis. Exclude thyroid disease, stimulants and alcohol withdrawal, and ask about depression.',
  resultUnit: 'points (0-21)',
  references: [
    'Spitzer RL, Kroenke K, Williams JB, Löwe B. A brief measure for assessing generalized anxiety disorder: the GAD-7. Arch Intern Med. 2006;166(10):1092-1097.',
  ],
});

export default gad7Config;
