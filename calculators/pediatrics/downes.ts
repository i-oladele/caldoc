import { scoreCalculator } from '@/calculators/score';

export const downesConfig = scoreCalculator({
  id: 'downes',
  name: 'Downes Score',
  description: 'Severity of respiratory distress in term newborns.',
  category: 'pediatrics',
  items: [
    { id: 'respiratoryRate', label: 'Respiratory rate', options: [['Below 60/min', 0], ['60 to 80/min', 1], ['Above 80/min', 2]] },
    { id: 'retractions', label: 'Chest retractions', options: [['None', 0], ['Mild', 1], ['Severe', 2]] },
    { id: 'cyanosis', label: 'Cyanosis', options: [['None', 0], ['Relieved by oxygen', 1], ['Present on oxygen', 2]] },
    { id: 'airEntry', label: 'Air entry', options: [['Good', 0], ['Mildly reduced', 1], ['None', 2]] },
    { id: 'grunting', label: 'Grunting', options: [['None', 0], ['Heard with a stethoscope', 1], ['Heard without one', 2]] },
  ],
  bands: [
    { min: 0, label: 'No or mild respiratory distress', detail: 'Monitor, and score again regularly.', status: 'success' },
    { min: 4, label: 'Respiratory distress', detail: 'Give oxygen or CPAP, look for the cause, and monitor closely.', status: 'warning' },
    { min: 8, label: 'Impending respiratory failure', detail: 'Needs ventilatory support now. Call senior help and arrange intensive care.', status: 'danger' },
  ],
  resultUnit: 'points (0-10)',
  references: [
    'Downes JJ, Vidyasagar D, Boggs TR Jr, Morrow GM 3rd. Respiratory distress syndrome of newborn infants. I. New clinical scoring system (RDS score) with acid-base and blood-gas correlations. Clin Pediatr (Phila). 1970;9(6):325-331.',
    'Singh R, Munian LP, Memela NA. Management of neonates with respiratory distress syndrome in resource-limited settings. S Afr Fam Pract. 2024;66(1):a5938.',
  ],
});

export default downesConfig;
