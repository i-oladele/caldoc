import { choice, weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const therapeuticFeedsConfig: CalculatorConfig = {
  id: 'therapeutic-feeds',
  name: 'Therapeutic Feeds (F-75 and F-100)',
  description: 'Feed volumes for inpatient care of severe acute malnutrition.',
  category: 'pediatrics',
  fields: [
    weightKg(2, 30),
    choice('phase', 'Feed', [
      ['F-75: stabilisation', 'f75'],
      ['F-75: stabilisation with severe oedema (+++)', 'f75oedema'],
      ['F-100: rehabilitation', 'f100'],
    ]),
    choice('interval', 'Feed every', [['2 hours', '2'], ['3 hours', '3'], ['4 hours', '4']]),
  ],
  calculate: v => {
    const weight = num(v, 'weight');
    const feeds = 24 / num(v, 'interval');
    if (v.phase === 'f100') {
      const low = weight * 150;
      const high = weight * 220;
      return {
        result: Math.round(low / feeds),
        headline: `${show(low / feeds)} to ${show(high / feeds)} mL per feed, ${feeds} feeds a day`,
        interpretation:
          `${show(low)} to ${show(high)} mL of F-100 a day (150 to 220 mL/kg, or kcal/kg).\n\n` +
          '• Move from F-75 over 2 to 3 days: first give the same volume of F-100, then add 10 mL to each feed until some is left over.\n' +
          '• Slow down if breathing or pulse rises: these are early signs of heart failure.\n' +
          '• Ready-to-use therapeutic food can replace F-100 once appetite returns.\n• Undiluted F-100 is not for infants under 6 months.',
      };
    }
    const perKg = v.phase === 'f75oedema' ? 100 : 130;
    const daily = weight * perKg;
    return {
      result: Math.round(daily / feeds),
      headline: `${show(daily / feeds)} mL per feed, ${feeds} feeds a day`,
      interpretation:
        `${show(daily)} mL of F-75 a day (${perKg} mL/kg).\n\n` +
        '• Feed day and night. Start with 2 to 3-hourly feeds if the child is very ill, vomiting or has diarrhoea.\n' +
        '• Use a nasogastric tube if the child takes less than 80% by mouth.\n• Do not give more than 100 kcal/kg/day in this phase, and do not give iron yet.\n' +
        '• Keep breastfeeding.\n• Move to F-100 or ready-to-use therapeutic food when appetite returns and oedema is going down.',
    };
  },
  formula: 'F-75: 130 mL/kg/day (100 mL/kg/day with severe oedema)\nF-100: 150 to 220 mL/kg/day\n\nVolume per feed = daily volume ÷ number of feeds',
  references: [
    'World Health Organization. Pocket book of hospital care for children. 2nd ed. Geneva: WHO; 2013.',
    'World Health Organization. Guideline: updates on the management of severe acute malnutrition in infants and children. Geneva: WHO; 2013.',
  ],
  resultUnit: 'mL per feed',
};

export default therapeuticFeedsConfig;
