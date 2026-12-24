import { scoreCalculator } from '@/calculators/score';

export const flammVbacConfig = scoreCalculator({
  id: 'flamm-vbac',
  name: 'Flamm Score (VBAC)',
  description: 'Chance of vaginal birth after one caesarean, scored on admission in labour.',
  category: 'obstetrics',
  items: [
    { id: 'age', label: 'Age under 40', points: 2 },
    {
      id: 'vaginalBirth',
      label: 'Previous vaginal birth',
      options: [['Before and after the first caesarean', 4], ['After the first caesarean', 2], ['Before the first caesarean', 1], ['None', 0]],
    },
    { id: 'reason', label: 'First caesarean was not for failure to progress', points: 1 },
    { id: 'effacement', label: 'Cervical effacement on admission', options: [['Over 75%', 2], ['25 to 75%', 1], ['Under 25%', 0]] },
    { id: 'dilatation', label: 'Cervix 4 cm or more on admission', points: 1 },
  ],
  bands: [
    { min: 0, label: 'About 49% had a vaginal birth', detail: 'The lowest-scoring group.', status: 'warning' },
    { min: 3, label: 'About 60% had a vaginal birth', detail: 'Below the average for the study.', status: 'warning' },
    { min: 4, label: 'About 67% had a vaginal birth', detail: 'Near the average for the study.', status: 'success' },
    { min: 5, label: 'Roughly 80 to 90% had a vaginal birth', detail: 'A good chance of success.', status: 'success' },
    { min: 8, label: 'About 95% had a vaginal birth', detail: 'The highest-scoring group.', status: 'success' },
  ],
  note: 'Only for women suitable for a trial of labour: one low transverse scar, no other reason for caesarean, and theatre available at once. The score does not predict uterine rupture.',
  resultUnit: 'points (0-10)',
  references: [
    'Flamm BL, Geiger AM. Vaginal birth after cesarean delivery: an admission scoring system. Obstet Gynecol. 1997;90(6):907-910.',
  ],
});

export default flammVbacConfig;
