import { scoreCalculator } from '@/calculators/score';

export const bisapConfig = scoreCalculator({
  id: 'bisap',
  name: 'BISAP Score (Acute Pancreatitis)',
  description: 'Early risk of death in acute pancreatitis, from the first 24 hours.',
  category: 'gastroenterology',
  items: [
    { id: 'urea', label: 'Urea above 8.9 mmol/L (BUN above 25 mg/dL)', points: 1 },
    { id: 'mental', label: 'Impaired mental state', hint: 'Disorientation, drowsiness or coma.', points: 1 },
    { id: 'sirs', label: 'SIRS: two or more', hint: 'Temperature below 36 or above 38 °C; pulse above 90; respiratory rate above 20 or PaCO₂ below 32 mmHg; white cells below 4 or above 12 × 10⁹/L.', points: 1 },
    { id: 'age', label: 'Age over 60', points: 1 },
    { id: 'effusion', label: 'Pleural effusion on imaging', points: 1 },
  ],
  bands: [
    { min: 0, label: 'Lower risk', detail: 'Mortality was below 1% in the lowest-scoring group. Give fluids and pain relief, feed early by mouth if tolerated, and score again as the first 24 hours go on.', status: 'success' },
    { min: 3, label: 'High risk of organ failure and death', detail: 'Organ failure was several times more likely at 3 or more, and mortality was above 20% in the highest-scoring group. Use high-dependency or intensive care, with close attention to fluids, oxygen and urine output.', status: 'danger' },
  ],
  note: 'Look for the cause in everyone: gallstones, alcohol, high triglycerides, high calcium and medicines.',
  resultUnit: 'points (0-5)',
  references: [
    'Wu BU, Johannes RS, Sun X, Tabak Y, Conwell DL, Banks PA. The early prediction of mortality in acute pancreatitis: a large population-based study. Gut. 2008;57(12):1698-1703.',
    'Singh VK, Wu BU, Bollen TL, et al. A prospective evaluation of the bedside index for severity in acute pancreatitis score in assessing mortality and intermediate markers of severity in acute pancreatitis. Am J Gastroenterol. 2009;104(4):966-971.',
  ],
});

export default bisapConfig;
