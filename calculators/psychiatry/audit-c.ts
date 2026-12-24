import { SEX } from '@/calculators/fields';
import { scoreFields, scoreTotal, scoreFormula, type ScoreItem } from '@/calculators/score';
import type { CalculatorConfig } from '@/calculators/types';

const ITEMS: ScoreItem[] = [
  {
    id: 'frequency',
    label: 'How often do you have a drink containing alcohol?',
    options: [['Never', 0], ['Monthly or less', 1], ['2 to 4 times a month', 2], ['2 to 3 times a week', 3], ['4 or more times a week', 4]],
  },
  {
    id: 'quantity',
    label: 'How many drinks do you have on a typical drinking day?',
    hint: 'If you never drink, choose the first answer.',
    options: [['0 to 2', 0], ['3 or 4', 1], ['5 or 6', 2], ['7 to 9', 3], ['10 or more', 4]],
  },
  {
    id: 'binge',
    label: 'How often do you have six or more drinks on one occasion?',
    options: [['Never', 0], ['Less than monthly', 1], ['Monthly', 2], ['Weekly', 3], ['Daily or almost daily', 4]],
  },
];

export const auditCConfig: CalculatorConfig = {
  id: 'audit-c',
  name: 'AUDIT-C (Alcohol)',
  description: 'Three-question screen for hazardous drinking.',
  category: 'psychiatry',
  fields: [SEX, ...scoreFields(ITEMS)],
  calculate: v => {
    const total = scoreTotal(ITEMS, v);
    const cutoff = v.sex === 'male' ? 4 : 3;
    const positive = total >= cutoff;
    return {
      result: total,
      headline: positive ? 'Screen positive for hazardous drinking' : 'Screen negative',
      interpretation:
        `The cut-off is ${cutoff} for ${v.sex === 'male' ? 'men' : 'women'}.\n\n` +
        (positive
          ? 'Complete the full 10-question AUDIT, give brief advice, and check for dependence before advising a sudden stop: withdrawal can be dangerous.'
          : 'No further action on this score alone. Any drinking is too much in pregnancy.') +
        '\n\nCount local drinks by their alcohol: a 60 cl bottle of 5% beer holds about 24 g, or more than two 10 g drinks.',
      status: positive ? 'warning' : 'success',
    };
  },
  formula: `Add the points for each question:\n${scoreFormula(ITEMS)}\n\nPositive: 4 or more in men, 3 or more in women`,
  references: [
    'Bush K, Kivlahan DR, McDonell MB, Fihn SD, Bradley KA. The AUDIT alcohol consumption questions (AUDIT-C): an effective brief screening test for problem drinking. Arch Intern Med. 1998;158(16):1789-1795.',
    'Bradley KA, Bush KR, Epler AJ, et al. Two brief alcohol-screening tests from the Alcohol Use Disorders Identification Test (AUDIT). Arch Intern Med. 2003;163(7):821-829.',
  ],
  resultUnit: 'points (0-12)',
};

export default auditCConfig;
