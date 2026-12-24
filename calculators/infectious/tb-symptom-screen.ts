import { scoreCalculator } from '@/calculators/score';

export const tbSymptomScreenConfig = scoreCalculator({
  id: 'tb-symptom-screen',
  name: 'TB Symptom Screen (HIV)',
  description: 'WHO four-symptom screen for adults and adolescents with HIV.',
  category: 'infectious',
  items: [
    { id: 'cough', label: 'Current cough', hint: 'Of any duration.', points: 1 },
    { id: 'fever', label: 'Fever', points: 1 },
    { id: 'weightLoss', label: 'Weight loss', points: 1 },
    { id: 'nightSweats', label: 'Night sweats', points: 1 },
  ],
  bands: [
    {
      min: 0,
      label: 'Screen negative',
      detail: 'Active TB is unlikely. Assess for TB preventive treatment, and screen again at every visit.',
      status: 'success',
    },
    {
      min: 1,
      label: 'Screen positive: investigate for TB',
      detail: 'One symptom is enough. Send sputum for a rapid molecular test (such as Xpert MTB/RIF Ultra), and arrange a chest X-ray and urine LAM where indicated.',
      status: 'warning',
    },
  ],
  note: 'For adults and adolescents with HIV. In people taking antiretroviral treatment the screen misses more cases, so add a chest X-ray if you can.',
  resultUnit: 'symptoms (0-4)',
  references: [
    'World Health Organization. WHO consolidated guidelines on tuberculosis. Module 2: screening. Geneva: WHO; 2021.',
    'Getahun H, Kittikraisak W, Heilig CM, et al. Development of a standardized screening rule for tuberculosis in people living with HIV in resource-constrained settings. PLoS Med. 2011;8(1):e1000391.',
  ],
});

export default tbSymptomScreenConfig;
