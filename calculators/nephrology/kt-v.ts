import { number, measured, weightKg, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';
import { UREA } from '@/calculators/units';

export const ktVConfig: CalculatorConfig = {
  id: 'kt-v',
  name: 'Dialysis Dose (Kt/V and URR)',
  description: 'Whether a haemodialysis session was adequate (Daugirdas).',
  category: 'nephrology',
  fields: [
    measured('pre', 'Urea before dialysis', UREA, 1, 100),
    measured('post', 'Urea after dialysis', UREA, 0.3, 90),
    number('hours', 'Session length', 1, 12, 'hours'),
    number('ultrafiltration', 'Fluid removed', 0, 10, 'L'),
    weightKg(10, 250, { hint: 'After dialysis.' }),
  ],
  validate: v => (num(v, 'post') >= num(v, 'pre') ? { post: 'Urea after dialysis must be lower than before.' } : null),
  calculate: v => {
    const ratio = num(v, 'post') / num(v, 'pre');
    const ktv = -Math.log(ratio - 0.008 * num(v, 'hours')) + ((4 - 3.5 * ratio) * num(v, 'ultrafiltration')) / num(v, 'weight');
    const value = round(ktv, 2);
    return {
      result: value,
      headline: value >= 1.4 ? 'Meets the target dose' : value >= 1.2 ? 'Meets the minimum, below target' : 'Below the minimum dose',
      interpretation:
        `Urea reduction ratio: ${show((1 - ratio) * 100)}% (aim for 65% or more).\n\n` +
        'For dialysis three times a week, aim for a Kt/V of 1.4, with a minimum of 1.2. Patients dialysed only once or twice a week need more than this figure can show, unless their own kidneys still work.' +
        (value < 1.2 ? '\n\nCheck session length, blood flow, the access (including recirculation), dialyser size and clotting, and how the samples were taken.' : ''),
      status: value >= 1.4 ? 'success' : value >= 1.2 ? 'warning' : 'danger',
    };
  },
  formula: 'Kt/V = −ln(R − 0.008 × t) + (4 − 3.5 × R) × UF ÷ W\nURR = (1 − R) × 100\n\nR = urea after ÷ urea before; t = hours; UF = fluid removed (L); W = weight after dialysis (kg)',
  references: [
    'Daugirdas JT. Second generation logarithmic estimates of single-pool variable volume Kt/V: an analysis of error. J Am Soc Nephrol. 1993;4(5):1205-1213.',
    'National Kidney Foundation. KDOQI clinical practice guideline for hemodialysis adequacy: 2015 update. Am J Kidney Dis. 2015;66(5):884-930.',
  ],
  resultUnit: 'Kt/V',
};

export default ktVConfig;
