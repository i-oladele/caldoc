import { number, SEX, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const waistRatioConfig: CalculatorConfig = {
  id: 'waist-ratio',
  name: 'Waist-Hip and Waist-Height Ratio',
  description: 'Central obesity and its effect on heart and diabetes risk.',
  category: 'general',
  fields: [
    SEX,
    number('waist', 'Waist', 40, 250, 'cm', { hint: 'Midway between the lowest rib and the top of the hip bone.' }),
    number('hip', 'Hip', 50, 250, 'cm', { hint: 'At the widest part.' }),
    number('height', 'Height', 100, 230, 'cm'),
  ],
  calculate: v => {
    const whr = round(num(v, 'waist') / num(v, 'hip'), 2);
    const whtr = round(num(v, 'waist') / num(v, 'height'), 2);
    const limit = v.sex === 'male' ? 0.9 : 0.85;
    const high = whr >= limit;
    return {
      result: whr,
      headline: high || whtr >= 0.5 ? 'Central obesity: raised risk' : 'No central obesity',
      interpretation:
        `• Waist-hip ratio ${show(whr, 2)}: ${high ? 'raised' : 'normal'} (limit ${limit === 0.9 ? '0.90 in men' : '0.85 in women'})\n` +
        `• Waist-height ratio ${show(whtr, 2)}: ${whtr >= 0.6 ? 'high risk' : whtr >= 0.5 ? 'raised' : 'normal'} (keep the waist below half the height)\n\n` +
        (high || whtr >= 0.5
          ? 'Check blood pressure, glucose and lipids, and advise on diet, activity and weight. Central obesity raises risk even with a normal BMI.'
          : 'Keep up healthy habits.') +
        '\n\nNot for use in pregnancy.',
      status: whtr >= 0.6 ? 'danger' : high || whtr >= 0.5 ? 'warning' : 'success',
    };
  },
  formula: 'Waist-hip ratio = waist ÷ hip; raised at 0.90 or more in men, 0.85 or more in women\nWaist-height ratio = waist ÷ height; raised at 0.5 or more',
  references: [
    'World Health Organization. Waist circumference and waist-hip ratio: report of a WHO expert consultation, Geneva, 8-11 December 2008. Geneva: WHO; 2011.',
    'Ashwell M, Gunn P, Gibson S. Waist-to-height ratio is a better screening tool than waist circumference and BMI for adult cardiometabolic risk factors: systematic review and meta-analysis. Obes Rev. 2012;13(3):275-286.',
  ],
  resultUnit: 'waist ÷ hip',
};

export default waistRatioConfig;
