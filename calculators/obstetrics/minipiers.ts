import { number, choice, check, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const minipiersConfig: CalculatorConfig = {
  id: 'minipiers',
  name: 'miniPIERS (Pre-eclampsia Risk)',
  description: 'Risk of serious maternal complications within 48 hours in hypertensive pregnancy.',
  category: 'obstetrics',
  fields: [
    choice('parity', 'Previous births', [['None', 'none'], ['One or more', 'multiparous']]),
    number('gestation', 'Gestational age', 20, 44, 'weeks'),
    number('systolic', 'Systolic BP', 90, 280, 'mmHg'),
    choice('protein', 'Urine protein (dipstick)', [['None to 1+', '0'], ['2+', '2'], ['3+', '3'], ['4+', '4']]),
    check('bleeding', 'Vaginal bleeding with abdominal pain'),
    check('headache', 'Headache or visual changes'),
    check('chest', 'Chest pain or breathlessness'),
  ],
  calculate: v => {
    const protein: Record<string, number> = { '0': 0, '2': -0.218, '3': 0.424, '4': 0.512 };
    const logit =
      -5.77 +
      (v.parity === 'multiparous' ? -0.298 : 0) -
      1.07 * Math.log(num(v, 'gestation')) +
      1.34 * Math.log(num(v, 'systolic')) +
      protein[String(v.protein)] +
      (v.bleeding === true ? 1.18 : 0) +
      (v.headache === true ? 0.422 : 0) +
      (v.chest === true ? 0.847 : 0);
    const risk = 100 / (1 + Math.exp(-logit));
    const severe = num(v, 'systolic') >= 160;
    const high = risk >= 25;
    return {
      result: round(risk, 1),
      headline: high ? 'High risk (25% or more)' : 'Below the high-risk threshold (25%)',
      interpretation:
        (severe ? 'Systolic BP is 160 mmHg or more: treat it now, whatever the score.\n\n' : '') +
        (high
          ? 'Give magnesium sulfate, control blood pressure, and transfer to a hospital that can deliver the baby and give intensive care.'
          : 'Keep monitoring blood pressure, symptoms and urine. Repeat the score if anything changes; a low score does not rule out eclampsia.') +
        '\n\nThe model was built in low and middle-income countries and has done less well in some later studies, so use it with clinical judgement.',
      status: high || severe ? 'danger' : 'warning',
    };
  },
  formula:
    'Risk = 1 ÷ (1 + e^−x), where\nx = −5.77 − 0.298 (if multiparous) − 1.07 × ln(weeks) + 1.34 × ln(systolic BP)\n+ protein (2+: −0.218, 3+: +0.424, 4+: +0.512)\n+ 1.18 (vaginal bleeding with abdominal pain)\n+ 0.422 (headache or visual changes)\n+ 0.847 (chest pain or breathlessness)',
  references: [
    'Payne BA, Hutcheon JA, Ansermino JM, et al. A risk prediction model for the assessment and triage of women with hypertensive disorders of pregnancy in low-resourced settings: the miniPIERS (Pre-eclampsia Integrated Estimate of RiSk) multi-country prospective cohort study. PLoS Med. 2014;11(1):e1001589.',
  ],
  resultUnit: '% risk',
};

export default minipiersConfig;
