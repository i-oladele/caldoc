import { scoreCalculator } from '@/calculators/score';

export const percConfig = scoreCalculator({
  id: 'perc',
  name: 'PERC Rule',
  description: 'Rules out pulmonary embolism without tests when suspicion is already low.',
  category: 'respiratory',
  items: [
    { id: 'age', label: 'Age 50 or over', points: 1 },
    { id: 'heartRate', label: 'Heart rate 100/min or more', points: 1 },
    { id: 'spo2', label: 'SpO₂ below 95% on air', points: 1 },
    { id: 'swelling', label: 'Swelling of one leg', points: 1 },
    { id: 'haemoptysis', label: 'Haemoptysis', points: 1 },
    { id: 'surgery', label: 'Surgery or trauma in the last 4 weeks', hint: 'Needing hospital treatment.', points: 1 },
    { id: 'previous', label: 'Previous DVT or PE', points: 1 },
    { id: 'oestrogen', label: 'Taking oestrogen', hint: 'Combined contraceptive or hormone replacement.', points: 1 },
  ],
  bands: [
    { min: 0, label: 'PERC negative', detail: 'If your clinical suspicion is low (under 15%), PE is excluded and no D-dimer is needed.', status: 'success' },
    { min: 1, label: 'PERC positive: cannot rule out PE', detail: 'Go on to the Wells score and D-dimer. A positive result does not mean PE is present.', status: 'warning' },
  ],
  note: 'Do not use it if suspicion is moderate or high, in pregnancy, or in sickle cell disease.',
  resultUnit: 'criteria (0-8)',
  references: [
    'Kline JA, Mitchell AM, Kabrhel C, Richman PB, Courtney DM. Clinical criteria to prevent unnecessary diagnostic testing in emergency department patients with suspected pulmonary embolism. J Thromb Haemost. 2004;2(8):1247-1255.',
  ],
});

export default percConfig;
