import { scoreCalculator } from '@/calculators/score';

export const thompsonHieConfig = scoreCalculator({
  id: 'thompson-hie',
  name: 'Thompson Score (HIE)',
  description: 'Severity of hypoxic-ischaemic encephalopathy after birth asphyxia.',
  category: 'pediatrics',
  items: [
    { id: 'tone', label: 'Tone', options: [['Normal', 0], ['Increased', 1], ['Reduced', 2], ['Flaccid', 3]] },
    { id: 'consciousness', label: 'Consciousness', options: [['Normal', 0], ['Hyperalert, staring', 1], ['Lethargic', 2], ['Comatose', 3]] },
    { id: 'fits', label: 'Fits', options: [['None', 0], ['Fewer than 3 a day', 1], ['More than 2 a day', 2]] },
    { id: 'posture', label: 'Posture', options: [['Normal', 0], ['Fisting, cycling', 1], ['Strong distal flexion', 2], ['Decerebrate', 3]] },
    { id: 'moro', label: 'Moro reflex', options: [['Normal', 0], ['Partial', 1], ['Absent', 2]] },
    { id: 'grasp', label: 'Grasp', options: [['Normal', 0], ['Poor', 1], ['Absent', 2]] },
    { id: 'suck', label: 'Suck', options: [['Normal', 0], ['Poor', 1], ['Absent, or bites', 2]] },
    { id: 'respiration', label: 'Breathing', options: [['Normal', 0], ['Hyperventilation', 1], ['Brief apnoea', 2], ['Apnoea, needs ventilation', 3]] },
    { id: 'fontanelle', label: 'Fontanelle', options: [['Normal', 0], ['Full, not tense', 1], ['Tense', 2]] },
  ],
  bands: [
    { min: 0, label: 'No encephalopathy', detail: 'Keep observing: signs can develop over the first days.', status: 'success' },
    { min: 1, label: 'Mild encephalopathy', detail: 'Score daily. Support feeding, glucose and temperature, and watch for fits. A score of 7 or more in the first hours is used in some units as a reason to consider cooling.', status: 'warning' },
    { min: 11, label: 'Moderate encephalopathy', detail: 'Intensive care where available. Consider cooling within 6 hours of birth if your unit offers it, and avoid overheating.', status: 'danger' },
    { min: 15, label: 'Severe encephalopathy', detail: 'In the original study, a peak score of 15 or more predicted an abnormal outcome at 1 year in 92% of such babies.', status: 'danger' },
  ],
  note: 'Score daily for the first week: the highest score and the time to recover matter most for outcome.',
  resultUnit: 'points (0-22)',
  references: [
    'Thompson CM, Puterman AS, Linley LL, et al. The value of a scoring system for hypoxic ischaemic encephalopathy in predicting neurodevelopmental outcome. Acta Paediatr. 1997;86(7):757-761.',
    'Cornette L. Therapeutic hypothermia in neonatal asphyxia. Facts Views Vis Obgyn. 2012;4(2):133-139.',
  ],
});

export default thompsonHieConfig;
