import { bodyWater, PATIENT } from '@/calculators/body-water';
import { number, weightKg, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const freeWaterDeficitConfig: CalculatorConfig = {
  id: 'free-water-deficit',
  name: 'Free Water Deficit',
  description: 'Water needed to correct a high sodium.',
  category: 'metabolism',
  fields: [
    PATIENT,
    weightKg(3, 250),
    number('sodium', 'Serum sodium', 141, 200, 'mmol/L'),
  ],
  calculate: v => {
    const sodium = num(v, 'sodium');
    const deficit = bodyWater(v) * (sodium / 140 - 1);
    const hours = Math.max(24, ((sodium - 140) / 10) * 24);
    return {
      result: round(deficit, 1),
      headline: `About ${show(deficit, 1)} litres`,
      interpretation:
        `Replace over at least ${show(hours)} hours, so that sodium falls by no more than 10 mmol/L a day (0.5 mmol/L an hour). Faster correction of long-standing hypernatraemia can cause cerebral oedema.\n\n` +
        '• Give water by mouth or tube if possible; otherwise 5% glucose or 0.45% saline.\n• If the patient is in shock, restore the circulation first with 0.9% saline.\n' +
        '• Add ongoing losses and daily needs, which this figure leaves out.\n• Measure sodium every 4 to 6 hours.',
      status: sodium > 160 ? 'danger' : 'warning',
    };
  },
  formula: 'Deficit (L) = total body water × (sodium ÷ 140 − 1)\n\nBody water = weight × 0.6 (children, men), 0.5 (women, men over 65) or 0.45 (women over 65)',
  references: [
    'Adrogué HJ, Madias NE. Hypernatremia. N Engl J Med. 2000;342(20):1493-1499.',
  ],
  resultUnit: 'L',
};

export default freeWaterDeficitConfig;
