import { scoreCalculator } from '@/calculators/score';

export const stopBangConfig = scoreCalculator({
  id: 'stop-bang',
  name: 'STOP-Bang (Sleep Apnoea)',
  description: 'Screens for obstructive sleep apnoea, including before surgery.',
  category: 'respiratory',
  items: [
    { id: 'snoring', label: 'Snores loudly', hint: 'Louder than talking, or heard through a closed door.', points: 1 },
    { id: 'tired', label: 'Often tired or sleepy in the daytime', points: 1 },
    { id: 'observed', label: 'Someone has seen breathing stop during sleep', points: 1 },
    { id: 'pressure', label: 'High blood pressure, or treated for it', points: 1 },
    { id: 'bmi', label: 'BMI above 35 kg/m²', points: 1 },
    { id: 'age', label: 'Age over 50', points: 1 },
    { id: 'neck', label: 'Neck circumference above 40 cm', points: 1 },
    { id: 'male', label: 'Male', points: 1 },
  ],
  bands: [
    { min: 0, label: 'Low risk', detail: 'Moderate or severe sleep apnoea is unlikely.', status: 'success' },
    { min: 3, label: 'Intermediate risk', detail: 'Consider a sleep study, above all with daytime sleepiness or resistant hypertension.', status: 'warning' },
    { min: 5, label: 'High risk', detail: 'Arrange a sleep study. Before surgery, tell the anaesthetist, limit opioids and sedatives, and monitor SpO₂ afterwards.', status: 'danger' },
  ],
  resultUnit: 'points (0-8)',
  references: [
    'Chung F, Yegneswaran B, Liao P, et al. STOP questionnaire: a tool to screen patients for obstructive sleep apnea. Anesthesiology. 2008;108(5):812-821.',
    'Chung F, Abdullah HR, Liao P. STOP-Bang questionnaire: a practical approach to screen for obstructive sleep apnea. Chest. 2016;149(3):631-638.',
  ],
});

export default stopBangConfig;
