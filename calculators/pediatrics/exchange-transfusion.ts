import { number, choice, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const exchangeTransfusionConfig: CalculatorConfig = {
  id: 'exchange-transfusion',
  name: 'Neonatal Exchange Transfusion',
  description: 'Volume for a single or double-volume exchange in jaundiced newborns.',
  category: 'pediatrics',
  fields: [
    number('weight', 'Weight', 0.4, 7, 'kg'),
    choice('maturity', 'Blood volume', [['Term: 80 mL/kg', '80'], ['Preterm: 100 mL/kg', '100']]),
    choice('volumes', 'Exchange', [['Double volume', '2'], ['Single volume', '1']], { defaultValue: '2' }),
  ],
  calculate: v => {
    const weight = num(v, 'weight');
    const total = weight * num(v, 'maturity') * num(v, 'volumes');
    const aliquot = weight * 5;
    return {
      result: Math.round(total),
      headline: `${show(total)} mL, in aliquots of up to ${show(aliquot, 1)} mL`,
      interpretation:
        `${num(v, 'volumes') === 2 ? 'A double-volume exchange removes about 90% of the baby’s red cells and 50% of the available bilirubin.' : 'A single-volume exchange removes about 63% of the baby’s red cells.'}\n\n` +
        `About ${Math.ceil(round(total / aliquot, 6))} cycles of 5 mL/kg, out then in, each over several minutes.\n\n` +
        '• Use fresh (under 5 days), warmed, screened blood, cross-matched with the mother’s plasma, with a haematocrit of 50 to 60%.\n' +
        '• Order extra for the tubing.\n• Monitor heart rate, temperature, calcium, potassium, glucose and platelets.\n• Continue phototherapy, and check bilirubin again within 2 hours, as it rebounds.',
      status: 'warning',
    };
  },
  formula: 'Volume = weight × blood volume (80 mL/kg term, 100 mL/kg preterm) × number of volumes',
  references: [
    'New HV, Berryman J, Bolton-Maggs PH, et al. Guidelines on transfusion for fetuses, neonates and older children. Br J Haematol. 2016;175(5):784-828.',
  ],
  resultUnit: 'mL',
};

export default exchangeTransfusionConfig;
