import { number, measured, check, AGE_MONTHS } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const childhoodPneumoniaConfig: CalculatorConfig = {
  id: 'childhood-pneumonia',
  name: 'Childhood Pneumonia (WHO/IMCI)',
  description: 'Classifies cough or difficult breathing in children under 5.',
  category: 'pediatrics',
  fields: [
    measured('age', 'Age', AGE_MONTHS, 0, 59),
    number('respiratoryRate', 'Respiratory rate', 10, 150, '/min', { hint: 'Count for a full minute while the child is calm.' }),
    check('indrawing', 'Lower chest wall indrawing'),
    check('dangerSign', 'Any danger sign', 'Cannot drink or breastfeed, vomits everything, convulsions, lethargic or unconscious, or stridor when calm.'),
    check('hypoxia', 'SpO₂ below 90%, or central cyanosis'),
  ],
  calculate: v => {
    const age = num(v, 'age');
    const rate = num(v, 'respiratoryRate');
    const limit = age < 2 ? 60 : age < 12 ? 50 : 40;
    const fast = rate >= limit;
    const severe = v.dangerSign === true || v.hypoxia === true;
    const summary = `${rate}/min is ${fast ? 'fast' : 'not fast'} for this age (cut-off ${limit}/min).`;
    if (age < 2 && (severe || fast || v.indrawing === true)) {
      return {
        result: rate,
        headline: 'Possible serious bacterial infection',
        interpretation: `${summary}\n\nIn a baby under 2 months any of these signs needs urgent care. Give the first dose of injectable antibiotics (such as ampicillin and gentamicin), prevent low blood glucose, keep warm and refer or admit now.`,
        status: 'danger',
      };
    }
    if (severe) {
      return {
        result: rate,
        headline: 'Severe pneumonia or very severe disease',
        interpretation: `${summary}\n\nGive oxygen if SpO₂ is below 90%, and the first dose of injectable antibiotics (ampicillin or benzylpenicillin with gentamicin). Refer or admit now. Consider malaria, and test for HIV.`,
        status: 'danger',
      };
    }
    if (fast || v.indrawing === true) {
      return {
        result: rate,
        headline: 'Pneumonia',
        interpretation: `${summary}\n\nGive oral amoxicillin (about 40 mg/kg twice a day for 5 days, or 3 days if there is no chest indrawing and HIV prevalence is low). Review in 3 days. Tell the carer to return at once if the child gets worse or cannot drink. Refer if there is chest indrawing and the child has HIV.`,
        status: 'warning',
      };
    }
    return {
      result: rate,
      headline: 'No pneumonia: cough or cold',
      interpretation: `${summary}\n\nNo antibiotic needed. Soothe the throat, keep feeding, and return if breathing becomes fast or difficult. Assess further if the cough lasts more than 14 days (TB, asthma).`,
      status: 'success',
    };
  },
  formula: 'Fast breathing:\n• Under 2 months: 60/min or more\n• 2 to 11 months: 50/min or more\n• 12 to 59 months: 40/min or more\n\nFast breathing or chest indrawing: pneumonia\nDanger sign or SpO₂ below 90%: severe pneumonia',
  references: [
    'World Health Organization. Revised WHO classification and treatment of childhood pneumonia at health facilities. Geneva: WHO; 2014.',
    'World Health Organization. Integrated management of childhood illness: chart booklet. Geneva: WHO; 2014.',
  ],
  resultUnit: 'breaths/min',
};

export default childhoodPneumoniaConfig;
