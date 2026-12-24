import { scoreCalculator } from '@/calculators/score';

export const biophysicalProfileConfig = scoreCalculator({
  id: 'biophysical-profile',
  name: 'Biophysical Profile',
  description: 'Fetal wellbeing from ultrasound and a non-stress test.',
  category: 'obstetrics',
  items: [
    { id: 'breathing', label: 'Fetal breathing', hint: 'At least one episode of 30 seconds in 30 minutes.', points: 2 },
    { id: 'movement', label: 'Fetal movement', hint: 'At least 3 body or limb movements in 30 minutes.', points: 2 },
    { id: 'tone', label: 'Fetal tone', hint: 'At least one extension and return to flexion, or opening and closing of a hand.', points: 2 },
    { id: 'fluid', label: 'Normal amniotic fluid', hint: 'At least one pocket deeper than 2 cm.', points: 2 },
    { id: 'nst', label: 'Reactive non-stress test', hint: 'At least 2 accelerations in 20 minutes.', points: 2 },
  ],
  bands: [
    { min: 0, label: 'Abnormal: high risk of fetal asphyxia', detail: 'Usually deliver, depending on gestation. At a score of 4 below 32 weeks, repeat or extend testing first.', status: 'danger' },
    { min: 6, label: 'Equivocal', detail: 'At term, consider delivery. Preterm, repeat within 24 hours.', status: 'warning' },
    { min: 8, label: 'Normal', detail: 'Low risk of asphyxia in the next week. Repeat as the reason for testing requires.', status: 'success' },
  ],
  alert: v => (v.fluid !== true ? 'Reduced fluid needs its own assessment, whatever the total score.' : undefined),
  resultUnit: 'points (0-10)',
  references: [
    'Manning FA, Platt LD, Sipos L. Antepartum fetal evaluation: development of a fetal biophysical profile. Am J Obstet Gynecol. 1980;136(6):787-795.',
    'Antepartum fetal surveillance: ACOG Practice Bulletin, Number 229. Obstet Gynecol. 2021;137(6):e116-e127.',
  ],
});

export default biophysicalProfileConfig;
