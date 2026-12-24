import { measured, weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';
import { HEMOGLOBIN } from '@/calculators/units';

export const ironDeficitConfig: CalculatorConfig = {
  id: 'iron-deficit',
  name: 'Iron Deficit (Ganzoni)',
  description: 'Total iron needed to correct anaemia and refill stores.',
  category: 'hematology',
  fields: [
    weightKg(5, 200, { hint: 'Use ideal weight in obesity, and pre-pregnancy weight in pregnancy.' }),
    measured('hemoglobin', 'Current haemoglobin', HEMOGLOBIN, 2, 18),
    measured('target', 'Target haemoglobin', HEMOGLOBIN, 8, 18, { hint: 'Usually 15 g/dL (150 g/L), or 13 g/dL below 35 kg.' }),
  ],
  validate: v =>
    num(v, 'target') <= num(v, 'hemoglobin') ? { target: 'The target must be higher than the current haemoglobin.' } : null,
  calculate: v => {
    const weight = num(v, 'weight');
    const stores = weight < 35 ? weight * 15 : 500;
    const deficit = weight * (num(v, 'target') - num(v, 'hemoglobin')) * 2.4;
    return {
      result: Math.round(deficit + stores),
      headline: `${show(deficit)} mg for haemoglobin + ${show(stores)} mg for stores`,
      interpretation:
        'Guides the total IV iron dose. Each product has its own limit for a single infusion, so follow the leaflet and split the total if needed.\n\n' +
        '• Do not give IV iron during active infection or in the first 12 weeks of pregnancy.\n• Give it where anaphylaxis can be treated.\n• In sickle cell disease and after many transfusions, confirm iron deficiency first.\n• Oral iron is the first choice if there is time and it is tolerated.',
    };
  },
  formula: 'Total iron (mg) = weight (kg) × (target − current Hb in g/dL) × 2.4 + stores\n\nStores: 500 mg, or 15 mg/kg below 35 kg',
  references: [
    'Ganzoni AM. Intravenous iron-dextran: therapeutic and experimental possibilities. Schweiz Med Wochenschr. 1970;100(7):301-303.',
  ],
  resultUnit: 'mg iron',
};

export default ironDeficitConfig;
