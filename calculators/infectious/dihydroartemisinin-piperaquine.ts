import { weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

const BANDS: [below: number, dha: number][] = [
  [8, 20],
  [11, 30],
  [17, 40],
  [25, 60],
  [36, 80],
  [60, 120],
  [80, 160],
  [Infinity, 200],
];

export const dihydroartemisininPiperaquineConfig: CalculatorConfig = {
  id: 'dihydroartemisinin-piperaquine',
  name: 'Dihydroartemisinin-Piperaquine Dose',
  description: 'Daily dose by weight for uncomplicated malaria.',
  category: 'infectious',
  fields: [weightKg(5, 200)],
  calculate: v => {
    const weight = num(v, 'weight');
    const dha = BANDS.find(([below]) => weight < below)![1];
    return {
      result: dha,
      headline: `${dha} mg dihydroartemisinin + ${dha * 8} mg piperaquine once a day for 3 days`,
      interpretation:
        `Each day, equal to:\n• ${show(dha / 40, 1)} of the 40/320 mg tablets, or\n• ${show(dha / 20, 1)} of the 20/160 mg tablets.\n\n` +
        '• Piperaquine prolongs the QT interval. Avoid with a long QT, or with other medicines that prolong it.\n' +
        '• Give at the same time each day with water, and not with a fatty meal.\n' +
        '• Repeat the dose if it is vomited within 30 minutes.\n• Not for severe malaria.',
    };
  },
  formula:
    'Dihydroartemisinin/piperaquine once a day for 3 days:\n• 5 to under 8 kg: 20/160 mg\n• 8 to under 11 kg: 30/240 mg\n• 11 to under 17 kg: 40/320 mg\n• 17 to under 25 kg: 60/480 mg\n• 25 to under 36 kg: 80/640 mg\n• 36 to under 60 kg: 120/960 mg\n• 60 to under 80 kg: 160/1280 mg\n• 80 kg and over: 200/1600 mg',
  references: [
    'World Health Organization. WHO guidelines for malaria. Geneva: WHO; 2025.',
    'Wattanakul T, Ogutu B, Kabanywanyi AM, et al. Pooled multicenter analysis of cardiovascular safety and population pharmacokinetic properties of piperaquine in African patients with uncomplicated falciparum malaria. Antimicrob Agents Chemother. 2020;64(7):e01848-19.',
  ],
  resultUnit: 'mg DHA a day',
};

export default dihydroartemisininPiperaquineConfig;
