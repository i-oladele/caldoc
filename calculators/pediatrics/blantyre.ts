import { scoreCalculator } from '@/calculators/score';

export const blantyreConfig = scoreCalculator({
  id: 'blantyre',
  name: 'Blantyre Coma Scale',
  description: 'Level of consciousness in young children, used in cerebral malaria.',
  category: 'pediatrics',
  items: [
    { id: 'eyes', label: 'Eye movements', options: [['Watches or follows a face', 1], ['Does not follow', 0]] },
    {
      id: 'motor',
      label: 'Best motor response',
      hint: 'Press the sternum or above the eye, then the nail bed.',
      options: [['Localises pain', 2], ['Withdraws limb from pain', 1], ['No or inappropriate response', 0]],
    },
    { id: 'verbal', label: 'Best verbal response', options: [['Cries appropriately, or speaks', 2], ['Moans or abnormal cry', 1], ['None', 0]] },
  ],
  bands: [
    {
      min: 0,
      label: 'Unrousable coma',
      detail: 'With malaria parasites and no other cause, this is cerebral malaria. Protect the airway, check and correct glucose, give parenteral artesunate, and exclude meningitis.',
      status: 'danger',
    },
    { min: 3, label: 'Reduced consciousness', detail: 'Check glucose, look for the cause, and score again often. Coma can develop quickly.', status: 'warning' },
    { min: 5, label: 'Fully conscious', detail: 'Normal score.', status: 'success' },
  ],
  note: 'After a fit, wait at least 30 minutes (1 hour if possible) before calling coma cerebral malaria.',
  resultUnit: 'points (0-5)',
  references: [
    'Molyneux ME, Taylor TE, Wirima JJ, Borgstein A. Clinical features and prognostic indicators in paediatric cerebral malaria: a study of 131 comatose Malawian children. Q J Med. 1989;71(265):441-459.',
    'World Health Organization. Severe malaria. Trop Med Int Health. 2014;19 Suppl 1:7-131.',
  ],
});

export default blantyreConfig;
