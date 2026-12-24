import { number } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const dareConfig: CalculatorConfig = {
  id: 'dare',
  name: 'Dare’s Formula (Fetal Weight)',
  description: 'Fetal weight from fundal height and abdominal girth (Ile-Ife, Nigeria).',
  category: 'obstetrics',
  fields: [
    number('fundalHeight', 'Symphysio-fundal height', 20, 60, 'cm'),
    number('girth', 'Abdominal girth at the umbilicus', 50, 180, 'cm'),
  ],
  calculate: v => {
    const weight = num(v, 'fundalHeight') * num(v, 'girth');
    const [label, status]: [string, CalculationStatus] =
      weight < 2500 ? ['Low: under 2500 g', 'warning'] : weight >= 4000 ? ['Large: 4000 g or more', 'warning'] : ['Usual range at term', 'success'];
    return {
      result: Math.round(weight),
      headline: label,
      interpretation:
        'Developed at Obafemi Awolowo University, Ile-Ife, for places without ultrasound. For use at term.\n\n' +
        'It tends to overestimate in women with obesity, and is not reliable with twins, too much fluid, fibroids or a non-cephalic presentation.',
      status,
    };
  },
  formula: 'Weight (g) = symphysio-fundal height (cm) × abdominal girth at the umbilicus (cm)',
  references: [
    'Dare FO, Ademowore AS, Ifaturoti OO, Nganwuchu A. The value of symphysio-fundal height/abdominal girth measurements in predicting fetal weight. Int J Gynaecol Obstet. 1990;31(3):243-248.',
  ],
  resultUnit: 'g',
};

export default dareConfig;
