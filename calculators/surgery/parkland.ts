import { number, weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const parklandConfig: CalculatorConfig = {
  id: 'parkland',
  name: 'Parkland Formula (Burns)',
  description: 'Resuscitation fluid for the first 24 hours after a burn.',
  category: 'surgery',
  fields: [
    weightKg(3, 250),
    number('tbsa', 'Burned area', 1, 100, '% of body', { hint: 'Partial and full thickness only; leave out simple redness.' }),
    number('hours', 'Time since the burn', 0, 24, 'hours', { defaultValue: '0' }),
  ],
  calculate: v => {
    const [weight, hours] = [num(v, 'weight'), num(v, 'hours')];
    const total = 4 * weight * num(v, 'tbsa');
    const half = total / 2;
    return {
      result: Math.round(total),
      headline:
        hours < 8
          ? `${show(half)} mL by 8 hours after the burn: ${show(half / (8 - hours))} mL an hour now`
          : `${show(half)} mL over hours 8 to 24: ${show(half / 16)} mL an hour`,
      interpretation:
        `Ringer’s lactate:\n• First half, ${show(half)} mL, within 8 hours of the burn itself (not of arrival).\n• Second half, ${show(half)} mL, over the next 16 hours (${show(half / 16)} mL an hour).\n\n` +
        (hours >= 8 ? 'The first 8 hours have passed. If little fluid has been given, get senior advice on catching up.\n\n' : '') +
        'This is only a starting point. Adjust every hour to the urine output: 0.5 mL/kg/hour in adults, 1 mL/kg/hour in children under 30 kg. Many units now start with 2 to 3 mL/kg/% to avoid overload.\n\n' +
        '• Children also need maintenance fluid with glucose.\n• Use it for burns over 15% in adults and 10% in children.\n• Electrical and inhalation injuries often need more.',
      status: num(v, 'tbsa') >= 20 ? 'danger' : 'warning',
    };
  },
  formula: 'Fluid in 24 hours (mL) = 4 × weight (kg) × % of body burned\n\nHalf within 8 hours of the burn, half over the next 16 hours.',
  references: [
    'Baxter CR, Shires T. Physiological response to crystalloid resuscitation of severe burns. Ann N Y Acad Sci. 1968;150(3):874-894.',
    'Pham TN, Cancio LC, Gibran NS; American Burn Association. American Burn Association practice guidelines burn shock resuscitation. J Burn Care Res. 2008;29(1):257-266.',
  ],
  resultUnit: 'mL in 24 hours',
};

export default parklandConfig;
