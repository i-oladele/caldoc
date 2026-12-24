import { scoreCalculator } from '@/calculators/score';

export const wellsPeConfig = scoreCalculator({
  id: 'wells-pe',
  name: 'Wells Score (PE)',
  description: 'Clinical probability of pulmonary embolism.',
  category: 'respiratory',
  items: [
    { id: 'dvtSigns', label: 'Signs of deep vein thrombosis', hint: 'Leg swelling and pain on pressing over the deep veins.', points: 3 },
    { id: 'alternative', label: 'Another diagnosis is less likely than PE', points: 3 },
    { id: 'heartRate', label: 'Heart rate above 100/min', points: 1.5 },
    { id: 'immobilisation', label: 'Immobile for 3 days or more, or surgery in the last 4 weeks', points: 1.5 },
    { id: 'previous', label: 'Previous DVT or PE', points: 1.5 },
    { id: 'haemoptysis', label: 'Haemoptysis', points: 1 },
    { id: 'cancer', label: 'Cancer', hint: 'Treated in the last 6 months, or palliative.', points: 1 },
  ],
  bands: [
    { min: 0, label: 'PE unlikely', detail: 'Do a D-dimer. If it is negative, PE is excluded; if positive, arrange CT pulmonary angiography.', status: 'success' },
    { min: 4.5, label: 'PE likely', detail: 'Arrange CT pulmonary angiography now, without a D-dimer. Start anticoagulation if there will be a delay and no contraindication.', status: 'danger' },
  ],
  note: 'A total above 4 is “PE likely”. On the older three-level version: below 2 low, 2 to 6 moderate, above 6 high. Not validated in pregnancy. PE is also more common in sickle cell disease.',
  resultUnit: 'points (0-12.5)',
  references: [
    'Wells PS, Anderson DR, Rodger M, et al. Derivation of a simple clinical model to categorize patients probability of pulmonary embolism: increasing the models utility with the SimpliRED D-dimer. Thromb Haemost. 2000;83(3):416-420.',
    'van Belle A, Büller HR, Huisman MV, et al. Effectiveness of managing suspected pulmonary embolism using an algorithm combining clinical probability, D-dimer testing, and computed tomography. JAMA. 2006;295(2):172-179.',
  ],
});

export default wellsPeConfig;
