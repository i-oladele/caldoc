import { scoreCalculator } from '@/calculators/score';

export const silvermanAndersenConfig = scoreCalculator({
  id: 'silverman-andersen',
  name: 'Silverman-Andersen Score',
  description: 'Severity of respiratory distress in newborns, above all preterm.',
  category: 'pediatrics',
  items: [
    { id: 'chest', label: 'Upper chest', options: [['Moves with the abdomen', 0], ['Lags on breathing in', 1], ['See-saw', 2]] },
    { id: 'intercostal', label: 'Lower chest (intercostal) recession', options: [['None', 0], ['Just visible', 1], ['Marked', 2]] },
    { id: 'xiphoid', label: 'Xiphoid recession', options: [['None', 0], ['Just visible', 1], ['Marked', 2]] },
    { id: 'nares', label: 'Nasal flaring', options: [['None', 0], ['Minimal', 1], ['Marked', 2]] },
    { id: 'grunt', label: 'Expiratory grunt', options: [['None', 0], ['Heard with a stethoscope', 1], ['Heard without one', 2]] },
  ],
  bands: [
    { min: 0, label: 'No respiratory distress', detail: 'Continue routine observation.', status: 'success' },
    { min: 1, label: 'Mild respiratory distress', detail: 'Keep warm, monitor SpO₂, and score again regularly.', status: 'success' },
    { min: 4, label: 'Moderate respiratory distress', detail: 'Give oxygen to the target SpO₂ and consider CPAP.', status: 'warning' },
    { min: 7, label: 'Severe: impending respiratory failure', detail: 'Needs CPAP or ventilation now. Call senior help and arrange intensive care.', status: 'danger' },
  ],
  note: 'Unlike the APGAR score, a higher score is worse.',
  resultUnit: 'points (0-10)',
  references: [
    'Silverman WA, Andersen DH. A controlled clinical trial of effects of water mist on obstructive respiratory signs, death rate and necropsy findings among premature infants. Pediatrics. 1956;17(1):1-10.',
    'Hedstrom AB, Gove NE, Mayock DE, Batra M. Performance of the Silverman Andersen Respiratory Severity Score in predicting PCO2 and respiratory support in newborns: a prospective cohort study. J Perinatol. 2018;38(5):505-511.',
  ],
});

export default silvermanAndersenConfig;
