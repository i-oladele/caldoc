import { choice, weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const whoRehydrationConfig: CalculatorConfig = {
  id: 'who-rehydration',
  name: 'WHO Rehydration Plan (B and C)',
  description: 'ORS or IV fluid volumes for diarrhoea with dehydration.',
  category: 'infectious',
  fields: [
    weightKg(2, 120),
    choice('age', 'Age', [['Under 1 year', 'infant'], ['1 year or over', 'older']]),
    choice('dehydration', 'Dehydration', [
      ['Some (plan B)', 'some'],
      ['Severe (plan C)', 'severe'],
    ], { hint: 'Severe: two or more of lethargy or unconsciousness, sunken eyes, drinking poorly, very slow skin pinch.' }),
  ],
  calculate: v => {
    const weight = num(v, 'weight');
    const caution = 'Not for children with severe acute malnutrition, who need smaller volumes of ReSoMal.';
    if (v.dehydration === 'some') {
      const total = weight * 75;
      return {
        result: Math.round(total),
        headline: `Plan B: ${show(total)} mL of ORS over 4 hours`,
        interpretation:
          `75 mL/kg, or about ${show(total / 4)} mL an hour, in small frequent sips. Give more if the child wants it.\n\n` +
          '• If the child vomits, wait 10 minutes, then go on more slowly.\n• Keep breastfeeding.\n• Reassess after 4 hours and choose plan A, B or C again.\n• Give zinc for 10 to 14 days to children under 5.\n\n' +
          caution,
        status: 'warning',
      };
    }
    const infant = v.age === 'infant';
    return {
      result: Math.round(weight * 100),
      headline: `Plan C: ${show(weight * 100)} mL IV over ${infant ? '6' : '3'} hours`,
      interpretation:
        `Ringer’s lactate, or 0.9% saline if not available:\n• First ${show(weight * 30)} mL (30 mL/kg) over ${infant ? '1 hour' : '30 minutes'}.\n` +
        `• Then ${show(weight * 70)} mL (70 mL/kg) over ${infant ? '5 hours' : '2½ hours'}.\n\n` +
        `• Repeat the first part once if the radial pulse is still weak or absent.\n• Reassess every 15 to 30 minutes until the pulse is strong, then hourly.\n` +
        `• Give ORS (about 5 mL/kg/hour) as soon as the patient can drink.\n\n${caution}`,
      status: 'danger',
    };
  },
  formula: 'Plan B: ORS 75 mL/kg over 4 hours\n\nPlan C: 100 mL/kg IV\n• Under 1 year: 30 mL/kg over 1 hour, then 70 mL/kg over 5 hours\n• 1 year or over: 30 mL/kg over 30 minutes, then 70 mL/kg over 2½ hours',
  references: [
    'World Health Organization. The treatment of diarrhoea: a manual for physicians and other senior health workers. 4th rev. Geneva: WHO; 2005.',
    'World Health Organization. Pocket book of hospital care for children. 2nd ed. Geneva: WHO; 2013.',
  ],
  resultUnit: 'mL',
};

export default whoRehydrationConfig;
