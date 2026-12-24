import { scoreCalculator } from '@/calculators/score';

export const qsofaConfig = scoreCalculator({
  id: 'qsofa',
  name: 'qSOFA',
  description: 'Bedside check for poor outcome in adults with suspected infection.',
  category: 'infectious',
  items: [
    { id: 'respiratoryRate', label: 'Respiratory rate 22/min or more', points: 1 },
    { id: 'mentation', label: 'Altered mental state (GCS below 15)', points: 1 },
    { id: 'systolic', label: 'Systolic BP 100 mmHg or less', points: 1 },
  ],
  bands: [
    { min: 0, label: 'Lower risk', detail: 'A low score does not exclude sepsis. Keep monitoring, and treat on clinical suspicion.', status: 'success' },
    {
      min: 2,
      label: 'High risk of poor outcome',
      detail: 'Look for organ dysfunction (SOFA, lactate). Take cultures, and give antibiotics and fluids without delay if sepsis is likely.',
      status: 'danger',
    },
  ],
  note: 'The 2021 Surviving Sepsis guidelines advise against using qSOFA as the only screening tool, because it misses cases.',
  resultUnit: 'points (0-3)',
  references: [
    'Singer M, Deutschman CS, Seymour CW, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA. 2016;315(8):801-810.',
    'Evans L, Rhodes A, Alhazzani W, et al. Surviving Sepsis Campaign: international guidelines for management of sepsis and septic shock 2021. Intensive Care Med. 2021;47(11):1181-1247.',
  ],
});

export default qsofaConfig;
