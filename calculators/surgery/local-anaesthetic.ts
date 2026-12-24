import { number, choice, weightKg, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

const AGENTS: Record<string, [label: string, perKg: number, cap: number]> = {
  lidocaine: ['Lidocaine, plain', 3, 200],
  lidocaineAdrenaline: ['Lidocaine with adrenaline', 7, 500],
  bupivacaine: ['Bupivacaine', 2, 150],
  prilocaine: ['Prilocaine, plain', 6, 400],
};

export const localAnaestheticConfig: CalculatorConfig = {
  id: 'local-anaesthetic',
  name: 'Maximum Local Anaesthetic Dose',
  description: 'Largest safe dose and volume for infiltration.',
  category: 'surgery',
  fields: [
    choice('agent', 'Medicine', Object.entries(AGENTS).map(([value, [label]]) => [label, value])),
    number('strength', 'Strength', 0.1, 5, '%', { hint: '1% is 10 mg/mL.' }),
    weightKg(3, 250, { hint: 'Use ideal weight in obesity.' }),
  ],
  calculate: v => {
    const [label, perKg, cap] = AGENTS[String(v.agent)];
    const byWeight = num(v, 'weight') * perKg;
    const dose = Math.min(byWeight, cap);
    const volume = Math.floor(round((dose / (num(v, 'strength') * 10)) * 10, 6)) / 10;
    return {
      result: volume,
      headline: `${show(Math.floor(round(dose, 6)))} mg of ${label.toLowerCase()} = ${show(volume, 1)} mL`,
      interpretation:
        `${perKg} mg/kg, up to ${cap} mg${byWeight > cap ? ' (the cap applies here)' : ''}. Volumes are rounded down.\n\n` +
        '• Toxic effects add up when two local anaesthetics are used.\n• Use less in older, frail or pregnant patients, in heart, liver or kidney disease, and in areas with a rich blood supply.\n' +
        '• Aspirate before each injection and inject slowly.\n• Never use bupivacaine for IV regional anaesthesia.\n\n' +
        'Early signs of toxicity are tingling round the mouth, ringing ears and agitation, then fits and cardiac arrest. Stop, give oxygen, control fits, and give 20% lipid emulsion 1.5 mL/kg if available.' +
        (v.agent === 'lidocaine' ? '\n\nSome references allow plain lidocaine up to 4.5 mg/kg (300 mg).' : ''),
    };
  },
  formula: 'Maximum dose (mg) = weight × mg/kg, up to the cap\nVolume (mL) = dose ÷ (strength in % × 10)\n\n' +
    Object.values(AGENTS).map(([label, perKg, cap]) => `• ${label}: ${perKg} mg/kg, up to ${cap} mg`).join('\n'),
  references: [
    'Joint Formulary Committee. British National Formulary. London: BMJ Group and Pharmaceutical Press; 2025.',
    'Association of Anaesthetists of Great Britain and Ireland. AAGBI safety guideline: management of severe local anaesthetic toxicity. London: AAGBI; 2010.',
  ],
  resultUnit: 'mL maximum',
};

export default localAnaestheticConfig;
