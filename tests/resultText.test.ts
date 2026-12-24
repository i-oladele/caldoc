import { getCalculator } from '@/calculators';
import { runCalculator } from '@/calculators/form';
import type { CalculatorValues } from '@/calculators/types';
import { resultText } from '@/utils/resultText';

const textFor = (id: string, values: CalculatorValues) => {
  const config = getCalculator(id)!;
  const outcome = runCalculator(config, values);
  if (!outcome.ok) throw new Error(JSON.stringify(outcome));
  return resultText(config, values, outcome.result);
};

describe('a result copied as text', () => {
  it('has the result, every input as it was entered, and a link', () => {
    const text = textFor('egfr', { age: '50', sex: 'female', creatinine: '88', creatinineUnit: 'umol/L' });
    expect(text).toMatch(/^Estimated GFR/);
    expect(text).toMatch(/\nResult: \d/);
    expect(text).toContain('- Age: 50 years');
    expect(text).toContain('- Sex: Female');
    expect(text).toContain('- Serum Creatinine: 88 µmol/L');
    expect(text).toContain('https://caldoc.kunleoladele.com/calculator/egfr');
  });

  it('says which boxes were not ticked', () => {
    const [first, second] = getCalculator('crb65')!.fields;
    const text = textFor('crb65', { [first.id]: true });
    expect(text).toContain(`- ${first.label}: Yes`);
    expect(text).toContain(`- ${second.label}: No`);
  });
});
