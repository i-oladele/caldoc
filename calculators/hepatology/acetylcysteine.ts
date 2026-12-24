import { weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const acetylcysteineConfig: CalculatorConfig = {
  id: 'acetylcysteine',
  name: 'Acetylcysteine (Paracetamol Overdose)',
  description: 'Three-bag IV acetylcysteine doses by weight.',
  category: 'hepatology',
  fields: [weightKg(3, 300, { hint: 'Use actual weight. Doses are capped at 110 kg.' })],
  calculate: v => {
    const weight = Math.min(num(v, 'weight'), 110);
    const bag = (perKg: number) => `${show(weight * perKg)} mg (${show((weight * perKg) / 200, 1)} mL of 200 mg/mL)`;
    const child = weight < 40;
    return {
      result: Math.round(weight * 300),
      headline: `300 mg/kg in total over 21 hours${num(v, 'weight') > 110 ? ', capped at 110 kg' : ''}`,
      interpretation:
        `1. ${bag(150)} over 1 hour\n2. ${bag(50)} over 4 hours\n3. ${bag(100)} over 16 hours\n\n` +
        (child
          ? 'Dilute in 5% glucose. Volumes for children:\n• Under 20 kg: 3, then 7, then 14 mL/kg.\n• 20 to 40 kg: 100, then 250, then 500 mL.\n\n'
          : 'Dilute in 5% glucose or 0.9% saline: 200 mL, then 500 mL, then 1 litre.\n\n') +
        '• Start at once if the overdose was staggered, the time is unknown, or the patient presents after 8 hours with a toxic dose; otherwise use the 4-hour level and the treatment graph.\n' +
        '• Flushing, rash and wheeze are common in the first hour: pause, treat, and restart more slowly.\n• Recheck INR, ALT and creatinine before stopping, and continue the last bag if they are abnormal.',
      status: 'warning',
    };
  },
  formula: 'Bag 1: 150 mg/kg over 1 hour\nBag 2: 50 mg/kg over 4 hours\nBag 3: 100 mg/kg over 16 hours\n\nWeight capped at 110 kg.',
  references: [
    'Medicines and Healthcare products Regulatory Agency. Paracetamol overdose: new guidance on use of intravenous acetylcysteine. Drug Safety Update. 2012;6(2):A1.',
    'Prescott LF, Illingworth RN, Critchley JA, et al. Intravenous N-acetylcystine: the treatment of choice for paracetamol poisoning. Br Med J. 1979;2(6198):1097-1100.',
    'World Health Organization. Pocket book of hospital care for children. 2nd ed. Geneva: WHO; 2013.',
  ],
  resultUnit: 'mg total',
};

export default acetylcysteineConfig;
