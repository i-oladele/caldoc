import { scoreCalculator } from '@/calculators/score';

export const crb65Config = scoreCalculator({
  id: 'crb65',
  name: 'CRB-65 Score',
  description: 'Severity of community-acquired pneumonia without blood tests.',
  category: 'respiratory',
  items: [
    { id: 'confusion', label: 'New confusion', points: 1 },
    { id: 'respiratoryRate', label: 'Respiratory rate 30/min or more', points: 1 },
    { id: 'bloodPressure', label: 'Systolic BP below 90 or diastolic 60 mmHg or less', points: 1 },
    { id: 'age', label: 'Age 65 or over', points: 1 },
  ],
  bands: [
    { min: 0, label: 'Low risk: mortality about 1%', detail: 'Treatment at home is usually suitable.', status: 'success' },
    { min: 1, label: 'Intermediate risk: mortality about 8%', detail: 'Consider hospital assessment, above all with a score of 2.', status: 'warning' },
    { min: 3, label: 'High risk: mortality about 31%', detail: 'Admit urgently, and consider intensive care.', status: 'danger' },
  ],
  note: 'Also consider SpO₂, HIV, pregnancy, other illness and support at home. If urea is available, use CURB-65.',
  resultUnit: 'points (0-4)',
  references: [
    'Lim WS, van der Eerden MM, Laing R, et al. Defining community acquired pneumonia severity on presentation to hospital: an international derivation and validation study. Thorax. 2003;58(5):377-382.',
    'Bauer TT, Ewig S, Marre R, Suttorp N, Welte T. CRB-65 predicts death from community-acquired pneumonia. J Intern Med. 2006;260(1):93-101.',
  ],
});

export default crb65Config;
