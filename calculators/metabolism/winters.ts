import { number, measured, round, show } from '@/calculators/fields';
import { num, has } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';
import { PRESSURE } from '@/calculators/units';

export const wintersConfig: CalculatorConfig = {
  id: 'winters',
  name: 'Winter’s Formula',
  description: 'Expected PaCO₂ in metabolic acidosis, to find a second disorder.',
  category: 'metabolism',
  fields: [
    number('bicarbonate', 'Bicarbonate', 1, 24, 'mmol/L'),
    measured('paco2', 'Measured PaCO₂', PRESSURE, 5, 150, { required: false, hint: 'Optional, to compare.' }),
  ],
  calculate: v => {
    const expected = 1.5 * num(v, 'bicarbonate') + 8;
    const range = `${show(expected - 2, 1)} to ${show(expected + 2, 1)} mmHg (${show((expected - 2) / 7.50062, 1)} to ${show((expected + 2) / 7.50062, 1)} kPa)`;
    const measuredValue = num(v, 'paco2');
    const [headline, detail, status]: [string, string, CalculationStatus] = !has(v, 'paco2')
      ? [`Expected PaCO₂ ${range}`, 'Compare with the measured value.', 'success']
      : measuredValue > expected + 2
        ? ['PaCO₂ is too high: respiratory acidosis as well', 'Breathing is not keeping up. Look for tiredness, sedation or lung disease: the patient may need ventilation soon.', 'danger']
        : measuredValue < expected - 2
          ? ['PaCO₂ is too low: respiratory alkalosis as well', 'Think of sepsis, salicylate poisoning, liver failure, pain or pregnancy.', 'warning']
          : ['Compensation is as expected', 'A simple metabolic acidosis.', 'success'];
    return {
      result: round(expected, 1),
      headline,
      interpretation: `${has(v, 'paco2') ? `Expected PaCO₂ ${range}.\n\n` : ''}${detail}\n\nOnly for metabolic acidosis. Work out the anion gap next.`,
      status,
    };
  },
  formula: 'Expected PaCO₂ (mmHg) = 1.5 × bicarbonate + 8, ± 2',
  references: [
    'Albert MS, Dell RB, Winters RW. Quantitative displacement of acid-base equilibrium in metabolic acidosis. Ann Intern Med. 1967;66(2):312-322.',
  ],
  resultUnit: 'mmHg',
};

export default wintersConfig;
