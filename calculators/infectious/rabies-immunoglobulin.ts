import { number, choice, weightKg, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

/** Maximum dose in IU/kg. */
const PRODUCTS: Record<string, [label: string, perKg: number]> = {
  human: ['Human (HRIG)', 20],
  equine: ['Equine (ERIG)', 40],
};

export const rabiesImmunoglobulinConfig: CalculatorConfig = {
  id: 'rabies-immunoglobulin',
  name: 'Rabies Immunoglobulin Dose',
  description: 'Maximum dose and volume to infiltrate after a severe animal bite.',
  category: 'infectious',
  fields: [
    weightKg(2, 250),
    choice('product', 'Immunoglobulin', Object.entries(PRODUCTS).map(([value, [label]]) => [label, value])),
    number('strength', 'Strength', 50, 1000, 'IU/mL', { hint: 'From the vial label. It differs between products.' }),
  ],
  calculate: v => {
    const [, perKg] = PRODUCTS[String(v.product)];
    const dose = num(v, 'weight') * perKg;
    const volume = dose / num(v, 'strength');
    return {
      result: round(dose),
      headline: `Up to ${show(dose)} IU = ${show(volume, 1)} mL`,
      interpretation:
        `Maximum ${perKg} IU/kg, given once, as soon as possible and no later than 7 days after the first vaccine dose.\n\n` +
        '• Wash every wound with soap and running water for 15 minutes first.\n' +
        '• Infiltrate as much as will fit into and around the wounds. WHO no longer advises injecting the rest into a distant muscle.\n' +
        '• If there are many wounds, dilute with 0.9% saline so that all of them can be infiltrated.\n' +
        '• If a wound must be stitched, infiltrate first and stitch loosely.\n\n' +
        'Who needs it: category III exposure (bites or scratches that break the skin, saliva on broken skin or mucous membranes, any contact with bats) in someone not vaccinated before. It is not needed after previous full vaccination.\n\n' +
        'Everyone with a category II or III exposure needs the vaccine, starting today. Do not delay the vaccine if immunoglobulin is not available. Check tetanus cover as well.',
      status: 'warning',
    };
  },
  formula: 'Maximum dose (IU) = weight × 20 IU/kg (human) or 40 IU/kg (equine)\nVolume (mL) = dose ÷ strength (IU/mL)',
  references: [
    'World Health Organization. Rabies vaccines: WHO position paper, April 2018 - Recommendations. Vaccine. 2018;36(37):5500-5503.',
    'O’Brien KL, Nolan T; SAGE Working Group on Rabies. The WHO position on rabies immunization - 2018 updates. Vaccine. 2019;37 Suppl 1:A85-A87.',
  ],
  resultUnit: 'IU maximum',
};

export default rabiesImmunoglobulinConfig;
