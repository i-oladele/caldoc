import { scoreCalculator } from '@/calculators/score';

export const centorConfig = scoreCalculator({
  id: 'centor',
  name: 'Centor Score (McIsaac)',
  description: 'Likelihood of streptococcal sore throat, adjusted for age.',
  category: 'infectious',
  items: [
    { id: 'age', label: 'Age', options: [['3 to 14 years', 1], ['15 to 44 years', 0], ['45 years or over', -1]] },
    { id: 'fever', label: 'Temperature above 38 °C', points: 1 },
    { id: 'noCough', label: 'No cough', points: 1 },
    { id: 'nodes', label: 'Tender anterior neck nodes', points: 1 },
    { id: 'tonsils', label: 'Swollen tonsils or exudate', points: 1 },
  ],
  bands: [
    { min: -1, label: 'Low: about 1 to 2.5% streptococcal', detail: 'No test or antibiotic needed.', status: 'success' },
    { min: 1, label: 'Low: about 5 to 10% streptococcal', detail: 'Usually no test or antibiotic needed.', status: 'success' },
    { min: 2, label: 'Moderate: about 11 to 17% streptococcal', detail: 'Test (rapid antigen or culture) and treat if positive.', status: 'warning' },
    { min: 3, label: 'Moderate: about 28 to 35% streptococcal', detail: 'Test (rapid antigen or culture) and treat if positive.', status: 'warning' },
    { min: 4, label: 'High: about 51 to 53% streptococcal', detail: 'Test, or treat with penicillin or amoxicillin if testing is not available.', status: 'danger' },
  ],
  note: 'These figures come from North America. Where rheumatic fever is common, local guidance may be to treat at a lower score.',
  references: [
    'McIsaac WJ, White D, Tannenbaum D, Low DE. A clinical score to reduce unnecessary antibiotic use in patients with sore throat. CMAJ. 1998;158(1):75-83.',
    'Centor RM, Witherspoon JM, Dalton HP, Brody CE, Link K. The diagnosis of strep throat in adults in the emergency room. Med Decis Making. 1981;1(3):239-246.',
  ],
});

export default centorConfig;
