import { scoreCalculator } from '@/calculators/score';

const FREQUENCY: [string, number][] = [['Not at all', 0], ['Several days', 1], ['More than half the days', 2], ['Nearly every day', 3]];

export const phq9Config = scoreCalculator({
  id: 'phq-9',
  name: 'PHQ-9 (Depression)',
  description: 'Screens for depression and grades its severity over the last 2 weeks.',
  category: 'psychiatry',
  items: [
    { id: 'interest', label: 'Little interest or pleasure in doing things', options: FREQUENCY },
    { id: 'mood', label: 'Feeling down, depressed or hopeless', options: FREQUENCY },
    { id: 'sleep', label: 'Trouble falling or staying asleep, or sleeping too much', options: FREQUENCY },
    { id: 'energy', label: 'Feeling tired or having little energy', options: FREQUENCY },
    { id: 'appetite', label: 'Poor appetite or overeating', options: FREQUENCY },
    { id: 'failure', label: 'Feeling bad about yourself, or that you are a failure or have let yourself or your family down', options: FREQUENCY },
    { id: 'concentration', label: 'Trouble concentrating on things, such as reading the newspaper or watching television', options: FREQUENCY },
    { id: 'movement', label: 'Moving or speaking so slowly that others noticed, or the opposite: being fidgety or restless', options: FREQUENCY },
    { id: 'selfHarm', label: 'Thoughts that you would be better off dead or of hurting yourself in some way', options: FREQUENCY },
  ],
  bands: [
    { min: 0, label: 'Minimal or no depression', detail: 'No treatment needed on this score alone.', status: 'success' },
    { min: 5, label: 'Mild depression', detail: 'Watchful waiting; repeat the PHQ-9 at follow-up.', status: 'success' },
    { min: 10, label: 'Moderate depression', detail: 'Consider counselling, psychological treatment or an antidepressant. A score of 10 or more is the usual cut-off for major depression.', status: 'warning' },
    { min: 15, label: 'Moderately severe depression', detail: 'Active treatment with an antidepressant, psychological treatment or both.', status: 'danger' },
    { min: 20, label: 'Severe depression', detail: 'Start treatment now and refer to mental health services.', status: 'danger' },
  ],
  alert: v => (v.selfHarm !== '0' ? 'Thoughts of death or self-harm were reported. Assess suicide risk today, whatever the total.' : undefined),
  note: 'A screening tool, not a diagnosis. Exclude bipolar disorder, bereavement and physical causes such as thyroid disease and anaemia.',
  resultUnit: 'points (0-27)',
  references: [
    'Kroenke K, Spitzer RL, Williams JB. The PHQ-9: validity of a brief depression severity measure. J Gen Intern Med. 2001;16(9):606-613.',
    'Adewuya AO, Ola BA, Afolabi OO. Validity of the patient health questionnaire (PHQ-9) as a screening tool for depression amongst Nigerian university students. J Affect Disord. 2006;96(1-2):89-93.',
  ],
});

export default phq9Config;
