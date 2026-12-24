import { number, measured, choice, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig, UnitOption } from '@/calculators/types';

const GAUGE: UnitOption[] = [
  { value: 'bar', label: 'bar', factor: 1 },
  { value: 'psi', label: 'psi', factor: 1 / 14.5038 },
];

export const oxygenCylinderConfig: CalculatorConfig = {
  id: 'oxygen-cylinder',
  name: 'Oxygen Cylinder Duration',
  description: 'How long a cylinder will last at a given flow.',
  category: 'respiratory',
  fields: [
    choice('size', 'Cylinder (oxygen when full)', [
      ['D: 340 L', '340'],
      ['E: 680 L', '680'],
      ['F: 1360 L', '1360'],
      ['G: 3400 L', '3400'],
      ['J: 6800 L', '6800'],
    ]),
    measured('pressure', 'Gauge pressure now', GAUGE, 1, 230),
    measured('full', 'Pressure when full', GAUGE, 50, 230, { hint: 'Usually 137 bar (about 2000 psi). Check the label.' }),
    number('flow', 'Oxygen flow', 0.1, 60, 'L/min'),
  ],
  validate: v => (num(v, 'pressure') > num(v, 'full') * 1.1 ? { pressure: 'This is higher than the full pressure. Check both values.' } : null),
  calculate: v => {
    const litres = num(v, 'size') * (num(v, 'pressure') / num(v, 'full'));
    const minutes = litres / num(v, 'flow');
    const time = (total: number) => `${Math.floor(total / 60)} h ${Math.floor(total % 60)} min`;
    return {
      result: Math.floor(round(minutes, 6)),
      headline: `About ${time(round(minutes, 6))}`,
      interpretation:
        `About ${show(litres)} L left. Plan to change the cylinder with a quarter of this time to spare, at ${time(round(minutes * 0.75, 6))}.\n\n` +
        'For a transfer, take at least twice the oxygen you expect to use. Ventilators may use extra gas to drive them. Cylinder names and sizes vary by supplier: check the contents on the label.',
      status: minutes < 30 ? 'danger' : minutes < 60 ? 'warning' : 'success',
    };
  },
  formula: 'Oxygen left (L) = full contents × gauge pressure ÷ full pressure\nTime (minutes) = oxygen left ÷ flow (L/min)',
  references: [
    'Davey AJ, Diba A, editors. Ward’s anaesthetic equipment. 6th ed. Edinburgh: Saunders Elsevier; 2012.',
    'World Health Organization. Oxygen therapy for children: a manual for health workers. Geneva: WHO; 2016.',
  ],
  resultUnit: 'minutes',
};

export default oxygenCylinderConfig;
