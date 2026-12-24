import { number, SEX, show } from '@/calculators/fields';
import { num, has } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const peakFlowConfig: CalculatorConfig = {
  id: 'peak-flow',
  name: 'Predicted Peak Flow (Adults)',
  description: 'Expected peak expiratory flow, and how the patient compares.',
  category: 'respiratory',
  fields: [
    SEX,
    number('age', 'Age', 15, 85, 'years'),
    number('height', 'Height', 130, 210, 'cm'),
    number('actual', 'Measured peak flow', 30, 900, 'L/min', { required: false, hint: 'Optional: best of three blows.' }),
  ],
  calculate: v => {
    const [age, height] = [num(v, 'age'), num(v, 'height')];
    const predicted = Math.exp(
      v.sex === 'male'
        ? 0.544 * Math.log(age) - 0.0151 * age - 74.7 / height + 5.48
        : 0.376 * Math.log(age) - 0.012 * age - 58.8 / height + 5.63,
    );
    const note = 'The equation comes from UK adults and tends to overestimate in many African adults. The patient’s own best reading is a better guide when known.';
    if (!has(v, 'actual')) {
      return { result: Math.round(predicted), headline: `Predicted ${show(predicted)} L/min`, interpretation: note };
    }
    const percent = (num(v, 'actual') / predicted) * 100;
    const band: [string, string, CalculationStatus] =
      percent < 33
        ? ['life-threatening range in acute asthma', 'Call senior help. Give oxygen, nebulised salbutamol and ipratropium, steroids and magnesium.', 'danger']
        : percent <= 50
          ? ['acute severe range in asthma', 'Give oxygen if SpO₂ is low, salbutamol (spacer or nebuliser) and steroids. Admit if there is no good response.', 'danger']
          : percent <= 75
            ? ['moderate range in acute asthma', 'Give salbutamol by spacer and oral steroids, and reassess within the hour.', 'warning']
            : ['mild or no obstruction', 'Above 75% of predicted.', 'success'];
    return {
      result: Math.round(predicted),
      headline: `${show(percent)}% of predicted: ${band[0]}`,
      interpretation: `${band[1]}\n\n${note}`,
      status: band[2],
    };
  },
  formula: 'Men: ln PEF = 0.544 × ln(age) − 0.0151 × age − 74.7 ÷ height + 5.48\nWomen: ln PEF = 0.376 × ln(age) − 0.0120 × age − 58.8 ÷ height + 5.63\n\nAge in years, height in cm. Values are on the original Wright scale.',
  references: [
    'Nunn AJ, Gregg I. New regression equations for predicting peak expiratory flow in adults. BMJ. 1989;298(6680):1068-1070.',
    'British Thoracic Society, Scottish Intercollegiate Guidelines Network. SIGN 158: British guideline on the management of asthma. Edinburgh: SIGN; 2019.',
  ],
  resultUnit: 'L/min predicted',
};

export default peakFlowConfig;
