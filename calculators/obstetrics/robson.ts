import { choice } from '@/calculators/fields';
import type { CalculatorConfig } from '@/calculators/types';

const GROUPS = [
  'First birth, single, head down, 37 weeks or more, spontaneous labour',
  'First birth, single, head down, 37 weeks or more, induced or caesarean before labour',
  'Previous birth without a uterine scar, single, head down, 37 weeks or more, spontaneous labour',
  'Previous birth without a uterine scar, single, head down, 37 weeks or more, induced or caesarean before labour',
  'Previous caesarean section, single, head down, 37 weeks or more',
  'First birth, single breech',
  'Previous birth, single breech (including with a uterine scar)',
  'Multiple pregnancy (including with a uterine scar)',
  'Single, transverse or oblique lie (including with a uterine scar)',
  'Single, head down, under 37 weeks (including with a uterine scar)',
];

export const robsonConfig: CalculatorConfig = {
  id: 'robson',
  name: 'Robson Classification',
  description: 'Ten groups for comparing caesarean section rates.',
  category: 'obstetrics',
  fields: [
    choice('parity', 'Previous births', [
      ['None', 'none'],
      ['Yes, no caesarean', 'vaginal'],
      ['Yes, with a caesarean', 'caesarean'],
    ]),
    choice('fetuses', 'Babies', [['One', 'one'], ['Two or more', 'multiple']]),
    choice('lie', 'Presentation', [['Head down', 'cephalic'], ['Breech', 'breech'], ['Transverse', 'transverse']]),
    choice('gestation', 'Gestation', [['37 weeks or more', 'term'], ['Under 37 weeks', 'preterm']]),
    choice('onset', 'Labour', [['Spontaneous', 'spontaneous'], ['Induced', 'induced'], ['Caesarean first', 'prelabour']]),
  ],
  calculate: v => {
    const nulliparous = v.parity === 'none';
    const spontaneous = v.onset === 'spontaneous';
    const group =
      v.fetuses === 'multiple'
        ? 8
        : v.lie === 'transverse'
          ? 9
          : v.lie === 'breech'
            ? nulliparous ? 6 : 7
            : v.gestation === 'preterm'
              ? 10
              : v.parity === 'caesarean'
                ? 5
                : nulliparous
                  ? spontaneous ? 1 : 2
                  : spontaneous ? 3 : 4;
    return {
      result: group,
      headline: `Group ${group}: ${GROUPS[group - 1]}`,
      interpretation:
        'For audit: classify every woman who gives birth, then compare the size of each group, its caesarean rate and its share of all caesareans, over time and between hospitals. It does not say whether a caesarean is needed.' +
        (group === 2 || group === 4 ? `\n\nSubgroup ${group}${v.onset === 'induced' ? 'a (induced)' : 'b (caesarean before labour)'}.` : ''),
    };
  },
  formula: GROUPS.map((text, index) => `${index + 1}. ${text}`).join('\n'),
  references: [
    'Robson MS. Classification of caesarean sections. Fetal Matern Med Rev. 2001;12(1):23-39.',
    'World Health Organization. Robson classification: implementation manual. Geneva: WHO; 2017.',
  ],
  resultUnit: 'group (1-10)',
};

export default robsonConfig;
