import { number, choice, check, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const sirirajConfig: CalculatorConfig = {
  id: 'siriraj',
  name: 'Siriraj Stroke Score',
  description: 'Haemorrhage or infarct, when a CT scan is not available.',
  category: 'neurology',
  fields: [
    choice('consciousness', 'Consciousness', [['Alert', '0'], ['Drowsy or stuporous', '1'], ['Semicoma or coma', '2']], {
      hint: 'By Glasgow Coma Scale: 15, 9 to 14, 3 to 8.',
    }),
    check('vomiting', 'Vomiting'),
    check('headache', 'Headache within 2 hours of onset'),
    number('diastolic', 'Diastolic BP', 30, 200, 'mmHg'),
    check('atheroma', 'Atheroma marker', 'Diabetes, angina or intermittent claudication.'),
  ],
  calculate: v => {
    const score = round(
      2.5 * num(v, 'consciousness') +
        (v.vomiting === true ? 2 : 0) +
        (v.headache === true ? 2 : 0) +
        0.1 * num(v, 'diastolic') -
        (v.atheroma === true ? 3 : 0) -
        12,
      2,
    );
    const [headline, status]: [string, CalculationStatus] =
      score > 1 ? ['Haemorrhage more likely', 'danger'] : score < -1 ? ['Infarct more likely', 'warning'] : ['Uncertain: needs a CT scan', 'warning'];
    return {
      result: score,
      headline,
      interpretation:
        'Do not give aspirin, anticoagulants or thrombolysis on this score alone. It is wrong too often: arrange a CT scan as soon as one can be reached.\n\n' +
        'In a study in Maiduguri it was right in about 85% of the patients it classified, but left about a third unclassified. Check glucose, and protect the airway and swallowing in the meantime.',
      status,
    };
  },
  formula: '2.5 × consciousness (0, 1 or 2) + 2 × vomiting + 2 × headache + 0.1 × diastolic BP − 3 × atheroma − 12\n\nAbove +1: haemorrhage\nBelow −1: infarct\nBetween: uncertain',
  references: [
    'Poungvarin N, Viriyavejakul A, Komontri C. Siriraj stroke score and validation study to distinguish supratentorial intracerebral haemorrhage from infarction. BMJ. 1991;302(6792):1565-1567.',
    'Nyandaiti YW, Bwala SA. Validation study of the Siriraj stroke score in North-east Nigeria. Niger J Clin Pract. 2008;11(3):176-180.',
    'Chukwuonye II, Ohagwu KA, Uche EO, et al. Validation of Siriraj Stroke Score in southeast Nigeria. Int J Gen Med. 2015;8:349-353.',
  ],
  resultUnit: 'score',
};

export default sirirajConfig;
