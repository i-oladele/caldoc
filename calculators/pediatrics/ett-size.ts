import { number, choice, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const ettSizeConfig: CalculatorConfig = {
  id: 'ett-size',
  name: 'Paediatric Tracheal Tube Size',
  description: 'Tube size and depth by age, for children 1 to 12 years.',
  category: 'pediatrics',
  fields: [
    number('age', 'Age', 1, 12, 'years'),
    choice('cuff', 'Tube', [['Cuffed', 'cuffed'], ['Uncuffed', 'uncuffed']]),
  ],
  calculate: v => {
    const age = num(v, 'age');
    const exact = age / 4 + (v.cuff === 'cuffed' ? 3.5 : 4);
    const size = Math.round(exact * 2) / 2;
    return {
      result: size,
      headline: `${show(size, 1)} mm ${v.cuff === 'cuffed' ? 'cuffed' : 'uncuffed'}, about ${show(age / 2 + 12, 1)} cm at the lips`,
      interpretation:
        `Have ${show(size - 0.5, 1)} and ${show(size + 0.5, 1)} mm tubes ready as well.\n\n` +
        `• Nasal tube: about ${show(age / 2 + 15, 1)} cm at the nostril.\n• Confirm position with capnography, both sides of the chest and an X-ray.\n• Keep cuff pressure below 20 to 25 cmH₂O.`,
    };
  },
  formula: 'Uncuffed: age ÷ 4 + 4\nCuffed: age ÷ 4 + 3.5\nDepth at the lips: age ÷ 2 + 12 cm\nDepth at the nostril: age ÷ 2 + 15 cm\n\nSize is the internal diameter in mm, rounded to the nearest 0.5.',
  references: [
    'Khine HH, Corddry DH, Kettrick RG, et al. Comparison of cuffed and uncuffed endotracheal tubes in young children during general anesthesia. Anesthesiology. 1997;86(3):627-631.',
    'Samuels M, Wieteska S, editors. Advanced paediatric life support: a practical approach to emergencies. 6th ed. Chichester: Wiley-Blackwell; 2016.',
  ],
  resultUnit: 'mm internal diameter',
};

export default ettSizeConfig;
