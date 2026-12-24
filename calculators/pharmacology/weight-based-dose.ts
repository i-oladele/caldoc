import { number, choice, round, show } from '@/calculators/fields';
import { num, has } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const weightBasedDoseConfig: CalculatorConfig = {
  id: 'weight-based-dose',
  name: 'Weight-Based Dose and Volume',
  description: 'Turns mg/kg into a dose, and into mL of the medicine you have.',
  category: 'pharmacology',
  fields: [
    number('weight', 'Weight', 0.4, 300, 'kg'),
    number('perKg', 'Dose', 0.0001, 1000, 'mg/kg per dose', { hint: 'If the guide gives mg/kg a day, divide by the number of doses first.' }),
    number('maximum', 'Maximum single dose', 0.001, 100000, 'mg', { required: false, hint: 'Optional.' }),
    number('strength', 'Medicine strength', 0.001, 100000, 'mg', { required: false, hint: 'Optional: 125 for a 125 mg/5 mL syrup.' }),
    number('perVolume', 'in this volume', 0.1, 1000, 'mL', { defaultValue: '5' }),
    choice('times', 'Doses a day', [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['6', '6']]),
  ],
  calculate: v => {
    const byWeight = num(v, 'weight') * num(v, 'perKg');
    const capped = has(v, 'maximum') && byWeight > num(v, 'maximum');
    const dose = capped ? num(v, 'maximum') : byWeight;
    const daily = dose * num(v, 'times');
    const places = dose < 1 ? 3 : dose < 10 ? 2 : 1;
    const volume = has(v, 'strength') ? (dose / num(v, 'strength')) * num(v, 'perVolume') : NaN;
    return {
      result: round(dose, places),
      headline: `${show(dose, places)} mg${has(v, 'strength') ? ` = ${show(volume, volume < 1 ? 2 : 1)} mL` : ''} per dose`,
      interpretation:
        (capped ? `The maximum dose applies: by weight it would be ${show(byWeight, places)} mg.\n\n` : '') +
        `${show(daily, places)} mg a day in ${v.times} dose${v.times === '1' ? '' : 's'}.\n\n` +
        'Check the strength on the label, and ask a colleague to check doses for children. Adult maximum doses still apply to heavy children.',
      status: capped ? 'warning' : 'success',
    };
  },
  formula: 'Dose (mg) = weight × mg/kg, up to the maximum\nVolume (mL) = dose ÷ strength (mg) × volume it is in (mL)',
  references: [
    'World Health Organization. Pocket book of hospital care for children. 2nd ed. Geneva: WHO; 2013.',
  ],
  resultUnit: 'mg per dose',
};

export default weightBasedDoseConfig;
