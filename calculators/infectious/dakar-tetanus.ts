import { scoreCalculator } from '@/calculators/score';

export const dakarTetanusConfig = scoreCalculator({
  id: 'dakar-tetanus',
  name: 'Dakar Score (Tetanus)',
  description: 'Severity and expected mortality in tetanus.',
  category: 'infectious',
  items: [
    { id: 'incubation', label: 'Incubation period under 7 days', hint: 'From injury to first symptom.', points: 1 },
    { id: 'onset', label: 'Period of onset under 2 days', hint: 'From first symptom to first spasm.', points: 1 },
    { id: 'entry', label: 'High-risk entry site', hint: 'Umbilicus, burn, uterus, open fracture, surgical wound or intramuscular injection.', points: 1 },
    { id: 'spasms', label: 'Spasms', points: 1 },
    { id: 'fever', label: 'Fever above 38.4 °C', points: 1 },
    { id: 'tachycardia', label: 'Tachycardia', hint: 'Above 120/min in adults, 150/min in newborns.', points: 1 },
  ],
  bands: [
    { min: 0, label: 'Mild: mortality under 10%', detail: 'Admit to a quiet room. Give antitoxin and metronidazole, clean the wound, and watch for spasms.', status: 'success' },
    { min: 2, label: 'Moderate: mortality 10 to 20%', detail: 'Give sedation and close monitoring, and be ready to protect the airway.', status: 'warning' },
    { min: 4, label: 'Severe: mortality 20 to 40%', detail: 'Intensive care: airway protection, control of spasms, and monitoring for autonomic instability.', status: 'danger' },
    { min: 5, label: 'Very severe: mortality above 50%', detail: 'Intensive care: early airway protection, ventilation, and control of autonomic instability.', status: 'danger' },
  ],
  note: 'Give tetanus vaccine as well: having tetanus does not make a person immune.',
  resultUnit: 'points (0-6)',
  references: [
    'Thwaites CL, Yen LM, Glover C, et al. Predicting the clinical outcome of tetanus: the tetanus severity score. Trop Med Int Health. 2006;11(3):279-287.',
    'Farrar JJ, Yen LM, Cook T, et al. Tetanus. J Neurol Neurosurg Psychiatry. 2000;69(3):292-301.',
  ],
});

export default dakarTetanusConfig;
