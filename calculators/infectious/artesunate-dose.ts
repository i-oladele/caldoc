import { choice, weightKg, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const artesunateDoseConfig: CalculatorConfig = {
  id: 'artesunate-dose',
  name: 'Artesunate Dose (Severe Malaria)',
  description: 'Injectable artesunate dose, volume and vials by weight.',
  category: 'infectious',
  fields: [
    weightKg(2, 200),
    choice('route', 'Route', [['IV', 'iv'], ['IM', 'im']]),
  ],
  calculate: v => {
    const weight = num(v, 'weight');
    const perKg = weight < 20 ? 3 : 2.4;
    const dose = weight * perKg;
    const iv = v.route === 'iv';
    const strength = iv ? 10 : 20;
    const vials = Math.ceil(round(dose, 6) / 60);
    return {
      result: round(dose, 1),
      headline: `${show(dose, 1)} mg = ${show(dose / strength, 1)} mL ${iv ? 'IV' : 'IM'} per dose`,
      interpretation:
        `${perKg} mg/kg (${weight < 20 ? 'under 20 kg' : '20 kg and over'}). ${vials} vial${vials === 1 ? '' : 's'} of 60 mg per dose.\n\n` +
        `Preparing each 60 mg vial:\n• Dissolve in 1 mL of the sodium bicarbonate supplied; shake until clear.\n` +
        (iv
          ? '• Add 5 mL of 5% glucose or 0.9% saline: 6 mL at 10 mg/mL. Inject slowly over 3 to 5 minutes.'
          : '• Add 2 mL of 5% glucose or 0.9% saline: 3 mL at 20 mg/mL. Inject into the front of the thigh.') +
        '\n• Use within 1 hour.\n\n' +
        'Schedule:\n• Give at 0, 12 and 24 hours, then once a day.\n• Continue for at least 24 hours, even if the patient improves sooner.\n' +
        '• Then give a full 3-day course of an artemisinin-based combination by mouth.\n\n' +
        'Check haemoglobin 7 to 14 days later, as haemolysis can be delayed. Vial sizes and diluents vary: follow the product leaflet.',
    };
  },
  formula: 'Under 20 kg: 3 mg/kg per dose\n20 kg and over: 2.4 mg/kg per dose\n\nVolume = dose ÷ 10 mg/mL (IV) or 20 mg/mL (IM)',
  references: [
    'World Health Organization. WHO guidelines for malaria. Geneva: WHO; 2025.',
    'Médecins Sans Frontières. Clinical guidelines: diagnosis and treatment manual. Malaria. Geneva: MSF; 2025.',
    'Dondorp AM, Fanello CI, Hendriksen IC, et al. Artesunate versus quinine in the treatment of severe falciparum malaria in African children (AQUAMAT). Lancet. 2010;376(9753):1647-1657.',
  ],
  resultUnit: 'mg per dose',
};

export default artesunateDoseConfig;
