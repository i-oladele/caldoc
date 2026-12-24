import { number, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const fib4Config: CalculatorConfig = {
  id: 'fib-4',
  name: 'FIB-4 Index',
  description: 'Likelihood of advanced liver fibrosis from age, AST, ALT and platelets.',
  category: 'hepatology',
  fields: [
    number('age', 'Age', 18, 110, 'years'),
    number('ast', 'AST', 1, 10000, 'U/L'),
    number('alt', 'ALT', 1, 10000, 'U/L'),
    number('platelets', 'Platelets', 1, 2000, '× 10⁹/L'),
  ],
  calculate: v => {
    const age = num(v, 'age');
    const fib4 = round((age * num(v, 'ast')) / (num(v, 'platelets') * Math.sqrt(num(v, 'alt'))), 2);
    const band: [string, string, CalculationStatus] =
      fib4 < 1.45
        ? ['Advanced fibrosis unlikely', 'Repeat every 1 to 3 years if the cause of liver disease remains.', 'success']
        : fib4 <= 3.25
          ? ['Indeterminate', 'Arrange elastography or another test of fibrosis.', 'warning']
          : ['Advanced fibrosis likely', 'Refer for liver assessment, and look for cirrhosis, varices and liver cancer.', 'danger'];
    return {
      result: fib4,
      headline: band[0],
      interpretation:
        band[1] +
        '\n\nIn fatty liver disease the lower cut-off is 1.3 (2.0 from age 65).' +
        (age < 35 ? ' The index is less reliable below age 35.' : '') +
        ' Not valid in acute hepatitis.',
      status: band[2],
    };
  },
  formula: 'FIB-4 = age × AST ÷ (platelets × √ALT)\n\nBelow 1.45: advanced fibrosis unlikely\nAbove 3.25: advanced fibrosis likely',
  references: [
    'Sterling RK, Lissen E, Clumeck N, et al. Development of a simple noninvasive index to predict significant fibrosis in patients with HIV/HCV coinfection. Hepatology. 2006;43(6):1317-1325.',
  ],
  resultUnit: 'index',
};

export default fib4Config;
