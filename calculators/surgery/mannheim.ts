import { scoreCalculator } from '@/calculators/score';

export const mannheimConfig = scoreCalculator({
  id: 'mannheim',
  name: 'Mannheim Peritonitis Index',
  description: 'Risk of death in peritonitis, including typhoid and ulcer perforation.',
  category: 'surgery',
  items: [
    { id: 'age', label: 'Age over 50', points: 5 },
    { id: 'female', label: 'Female', points: 5 },
    { id: 'organFailure', label: 'Organ failure', hint: 'Kidney, lung, shock, or bowel obstruction or paralysis for more than 24 hours.', points: 7 },
    { id: 'cancer', label: 'Cancer', points: 4 },
    { id: 'duration', label: 'Peritonitis for more than 24 hours before surgery', points: 4 },
    { id: 'origin', label: 'Source is not the colon', hint: 'For example stomach, duodenum, small bowel or appendix.', points: 4 },
    { id: 'diffuse', label: 'Generalised peritonitis', points: 6 },
    { id: 'exudate', label: 'Fluid in the abdomen', options: [['Clear', 0], ['Cloudy or purulent', 6], ['Faecal', 12]] },
  ],
  bands: [
    { min: 0, label: 'Lower risk: mortality about 2%', detail: 'Standard care after surgery, with monitoring for leak and abscess.', status: 'success' },
    { min: 21, label: 'Moderate risk: mortality about 23%', detail: 'High-dependency care after surgery. Watch closely for organ failure and further sepsis.', status: 'warning' },
    { min: 30, label: 'High risk: mortality about 59%', detail: 'Intensive care if available, and consider a planned second look or a damage-control approach.', status: 'danger' },
  ],
  note: 'Mortality figures come from 2003 patients in Europe. A score of 26 or more is also widely used as a high-risk cut-off.',
  resultUnit: 'points (0-47)',
  references: [
    'Billing A, Fröhlich D, Schildberg FW. Prediction of outcome using the Mannheim peritonitis index in 2003 patients. Br J Surg. 1994;81(2):209-213.',
    'Linder MM, Wacha H, Feldmann U, et al. Der Mannheimer Peritonitis-Index. Ein Instrument zur intraoperativen Prognose der Peritonitis. Chirurg. 1987;58(2):84-92.',
  ],
});

export default mannheimConfig;
