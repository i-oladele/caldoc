import { scoreCalculator } from '@/calculators/score';

const FREQUENCY: [string, number][] = [
  ['Not at all', 0],
  ['Less than 1 time in 5', 1],
  ['Less than half the time', 2],
  ['About half the time', 3],
  ['More than half the time', 4],
  ['Almost always', 5],
];

export const ipssConfig = scoreCalculator({
  id: 'ipss',
  name: 'IPSS (Prostate Symptoms)',
  description: 'Severity of urinary symptoms over the last month.',
  category: 'surgery',
  items: [
    { id: 'emptying', label: 'Feeling the bladder has not emptied completely', options: FREQUENCY },
    { id: 'frequencyScore', label: 'Passing urine again within 2 hours', options: FREQUENCY },
    { id: 'intermittency', label: 'Stopping and starting several times', options: FREQUENCY },
    { id: 'urgency', label: 'Finding it hard to hold on', options: FREQUENCY },
    { id: 'stream', label: 'Weak stream', options: FREQUENCY },
    { id: 'straining', label: 'Pushing or straining to begin', options: FREQUENCY },
    { id: 'nocturia', label: 'Times getting up at night to pass urine', options: [['None', 0], ['1', 1], ['2', 2], ['3', 3], ['4', 4], ['5 or more', 5]] },
  ],
  bands: [
    { min: 0, label: 'Mild symptoms', detail: 'Watchful waiting and advice: less fluid in the evening, less caffeine and alcohol, and a review of medicines.', status: 'success' },
    { min: 8, label: 'Moderate symptoms', detail: 'Consider an alpha blocker, with a 5-alpha reductase inhibitor if the prostate is large.', status: 'warning' },
    { min: 20, label: 'Severe symptoms', detail: 'Start treatment and refer to urology.', status: 'danger' },
  ],
  note:
    'Ask as well how much the symptoms bother the patient. The score does not tell benign enlargement from cancer: do a rectal examination and discuss PSA testing, as prostate cancer is common and often found late in Nigerian men. Refer urgently for retention, blood in the urine, kidney failure or a suspicious prostate.',
  resultUnit: 'points (0-35)',
  references: [
    'Barry MJ, Fowler FJ Jr, O’Leary MP, et al. The American Urological Association symptom index for benign prostatic hyperplasia. J Urol. 1992;148(5):1549-1557.',
  ],
});

export default ipssConfig;
