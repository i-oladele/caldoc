import { number, choice, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

/** Doses with about the same anti-inflammatory effect, in mg. */
const STEROIDS: Record<string, [label: string, dose: number]> = {
  hydrocortisone: ['Hydrocortisone', 20],
  prednisolone: ['Prednisolone or prednisone', 5],
  methylprednisolone: ['Methylprednisolone', 4],
  triamcinolone: ['Triamcinolone', 4],
  dexamethasone: ['Dexamethasone', 0.75],
  betamethasone: ['Betamethasone', 0.6],
  cortisone: ['Cortisone acetate', 25],
};
const OPTIONS = Object.entries(STEROIDS).map(([value, [label]]): [string, string] => [label, value]);

export const steroidConversionConfig: CalculatorConfig = {
  id: 'steroid-conversion',
  name: 'Steroid Conversion',
  description: 'Equivalent doses of corticosteroids by mouth or IV.',
  category: 'pharmacology',
  fields: [
    choice('from', 'From', OPTIONS),
    number('dose', 'Dose', 0.1, 2000, 'mg', { hint: 'Use the total daily dose.' }),
    choice('to', 'To', OPTIONS),
  ],
  calculate: v => {
    const [fromLabel, fromDose] = STEROIDS[String(v.from)];
    const [toLabel, toDose] = STEROIDS[String(v.to)];
    const units = num(v, 'dose') / fromDose;
    const dose = units * toDose;
    const places = dose < 10 ? 2 : 1;
    const prednisolone = units * 5;
    return {
      result: round(dose, places),
      headline: `${show(num(v, 'dose'), 2)} mg of ${fromLabel.toLowerCase()} ≈ ${show(dose, places)} mg of ${toLabel.toLowerCase()}`,
      interpretation:
        'This compares anti-inflammatory effect only, and is approximate. Round to the strengths you have.\n\n' +
        '• Salt-retaining effect differs: hydrocortisone and cortisone have the most, dexamethasone and betamethasone almost none. Do not use those two alone to replace hydrocortisone in adrenal insufficiency.\n' +
        '• Duration differs: hydrocortisone lasts 8 to 12 hours, prednisolone 12 to 36, dexamethasone 36 to 72.\n' +
        '• Not for inhaled, skin or joint steroids.\n\n' +
        `Equal to about ${show(prednisolone, 1)} mg of prednisolone.` +
        (prednisolone >= 5 ? ' If taken for more than 3 to 4 weeks, do not stop suddenly: the adrenal glands may be suppressed, so taper, and cover illness and surgery.' : ''),
      status: 'success',
    };
  },
  formula: 'New dose = current dose ÷ its equivalent × equivalent of the new steroid\n\nEquivalent doses (mg):\n' +
    Object.values(STEROIDS).map(([label, dose]) => `• ${label}: ${dose}`).join('\n'),
  references: [
    'Liu D, Ahmet A, Ward L, et al. A practical guide to the monitoring and management of the complications of systemic corticosteroid therapy. Allergy Asthma Clin Immunol. 2013;9(1):30.',
  ],
  resultUnit: 'mg',
};

export default steroidConversionConfig;
