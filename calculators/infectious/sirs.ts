import { scoreCalculator } from '@/calculators/score';

export const sirsConfig = scoreCalculator({
  id: 'sirs',
  name: 'SIRS Criteria',
  description: 'Systemic inflammatory response syndrome in adults.',
  category: 'infectious',
  items: [
    { id: 'temperature', label: 'Temperature above 38 °C or below 36 °C', points: 1 },
    { id: 'heartRate', label: 'Heart rate above 90/min', points: 1 },
    { id: 'breathing', label: 'Respiratory rate above 20/min', hint: 'Or PaCO₂ below 32 mmHg (4.3 kPa).', points: 1 },
    { id: 'whiteCells', label: 'White cells above 12 or below 4 × 10⁹/L', hint: 'Or more than 10% immature (band) forms.', points: 1 },
  ],
  bands: [
    { min: 0, label: 'SIRS criteria not met', detail: 'Sepsis is still possible, above all in older or immunosuppressed people.', status: 'success' },
    {
      min: 2,
      label: 'SIRS criteria met',
      detail: 'With a suspected infection, assess for sepsis: lactate, cultures, organ function. SIRS also follows trauma, burns, pancreatitis and surgery.',
      status: 'warning',
    },
  ],
  resultUnit: 'criteria (0-4)',
  references: [
    'Bone RC, Balk RA, Cerra FB, et al. Definitions for sepsis and organ failure and guidelines for the use of innovative therapies in sepsis. Chest. 1992;101(6):1644-1655.',
  ],
});

export default sirsConfig;
