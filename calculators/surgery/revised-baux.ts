import { number, check, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const revisedBauxConfig: CalculatorConfig = {
  id: 'revised-baux',
  name: 'Revised Baux Score (Burns)',
  description: 'Risk of death after a burn, from age, area and inhalation injury.',
  category: 'surgery',
  fields: [
    number('age', 'Age', 0, 110, 'years'),
    number('tbsa', 'Burned area', 1, 100, '% of body'),
    check('inhalation', 'Inhalation injury', 'Fire in a closed space, soot in the airway, singed nasal hair, hoarse voice.'),
  ],
  calculate: v => {
    const score = num(v, 'age') + num(v, 'tbsa') + (v.inhalation === true ? 17 : 0);
    const band: [string, string, CalculationStatus] =
      score >= 140
        ? ['Survival is unlikely', 'Few people survive at this level even in specialist centres. Discuss comfort-focused care with a senior team and the family.', 'danger']
        : score >= 100
          ? ['High risk of death', 'In specialist centres about half of patients survive at a score of roughly 130 to 140. Transfer to a burns centre if you can.', 'danger']
          : score >= 60
            ? ['Moderate risk', 'Needs specialist burns care.', 'warning']
            : ['Lower risk', 'Survival is likely with good burns care.', 'success'];
    return {
      result: round(score, 1),
      headline: band[0],
      interpretation: `${band[1]}\n\nThese outcomes come from well-resourced burns centres. Where intensive care, early grafting and blood are limited, mortality is high at much lower scores. Do not use the score alone to limit care.`,
      status: band[2],
    };
  },
  formula: 'Score = age (years) + % of body burned + 17 if there is inhalation injury',
  references: [
    'Osler T, Glance LG, Hosmer DW. Simplified estimates of the probability of death after burn injuries: extending and updating the Baux score. J Trauma. 2010;68(3):690-697.',
    'Roberts G, Lloyd M, Parker M, et al. The Baux score is dead. Long live the Baux score: a 27-year retrospective cohort study of mortality at a regional burns service. J Trauma Acute Care Surg. 2012;72(1):251-256.',
  ],
  resultUnit: 'points',
};

export default revisedBauxConfig;
