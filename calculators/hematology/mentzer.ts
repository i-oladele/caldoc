import { number, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const mentzerConfig: CalculatorConfig = {
  id: 'mentzer',
  name: 'Mentzer Index',
  description: 'Helps tell iron deficiency from thalassaemia trait in microcytic anaemia.',
  category: 'hematology',
  fields: [number('mcv', 'MCV', 40, 100, 'fL'), number('rbc', 'Red cell count', 0.5, 10, '× 10¹²/L')],
  calculate: v => {
    const index = round(num(v, 'mcv') / num(v, 'rbc'), 1);
    return {
      result: index,
      headline: index < 13 ? 'Favours thalassaemia trait' : index > 13 ? 'Favours iron deficiency' : 'Cannot tell them apart',
      interpretation:
        'Use only when the MCV is low (below 80 fL). It is a guide, not a diagnosis.\n\n' +
        '• Confirm iron deficiency with ferritin, which can be normal or high during infection.\n' +
        '• Alpha thalassaemia trait is common in West Africa and needs DNA testing; haemoglobin electrophoresis is usually normal.\n• Both conditions can be present together.',
    };
  },
  formula: 'Index = MCV (fL) ÷ red cell count (× 10¹²/L)\n\nBelow 13: thalassaemia trait more likely\nAbove 13: iron deficiency more likely',
  references: [
    'Mentzer WC Jr. Differentiation of iron deficiency from thalassaemia trait. Lancet. 1973;1(7808):882.',
  ],
  resultUnit: 'index',
};

export default mentzerConfig;
