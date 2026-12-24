import type { CalculationStatus, CalculatorConfig, CalculatorValues, InputField } from './types';

/**
 * Builds a calculator for a points score from its published table, so each score's file holds
 * only the table: items, what the totals mean, and the references. The fields, the total, the
 * breakdown and the formula text all come from that one table and cannot disagree.
 */
export interface ScoreItem {
  id: string;
  label: string;
  hint?: string;
  /** A tick box worth this many points. */
  points?: number;
  /** Or a choice between [label, points]; points must differ within an item. */
  options?: [label: string, points: number][];
}

export interface ScoreBand {
  /** Lowest total in this band. Bands are listed from the lowest up. */
  min: number;
  label: string;
  detail: string;
  status?: CalculationStatus;
}

interface Score extends Pick<CalculatorConfig, 'id' | 'name' | 'description' | 'category' | 'references'> {
  items: ScoreItem[];
  bands: ScoreBand[];
  resultUnit?: string;
  /** Shown after every result: limits of the score, or who it applies to. */
  note?: string;
  /** Anything that needs saying for particular answers. */
  alert?: (values: CalculatorValues, total: number) => string | undefined;
}

const signed = (points: number) => (points > 0 ? `+${points}` : String(points).replace('-', '−'));

const pointsFor = (item: ScoreItem, values: CalculatorValues): number =>
  item.options ? Number(values[item.id]) : values[item.id] === true ? item.points! : 0;

export function scoreTotal(items: readonly ScoreItem[], values: CalculatorValues): number {
  return items.reduce((total, item) => total + pointsFor(item, values), 0);
}

export function scoreFields(items: readonly ScoreItem[]): InputField[] {
  return items.map(({ id, label, hint, options }) => ({
    id,
    label,
    ...(hint ? { hint } : {}),
    ...(options
      ? { type: 'radio' as const, options: options.map(([text, points]) => ({ label: text, value: String(points) })) }
      : { type: 'checkbox' as const }),
  }));
}

/** What scored, one line each. */
export function scoreBreakdown(items: readonly ScoreItem[], values: CalculatorValues): string {
  const lines = items
    .filter(item => pointsFor(item, values) !== 0)
    .map(item => `• ${item.label}: ${signed(pointsFor(item, values))}`);
  return lines.length > 0 ? `Points:\n${lines.join('\n')}` : 'No points scored.';
}

export function scoreFormula(items: readonly ScoreItem[]): string {
  return items
    .map(item =>
      item.options
        ? `• ${item.label}: ${item.options.map(([text, points]) => `${text} (${signed(points)})`).join('; ')}`
        : `• ${item.label} (${signed(item.points!)})`,
    )
    .join('\n');
}

export function scoreCalculator({ items, bands, note, alert, resultUnit = 'points', ...rest }: Score): CalculatorConfig {
  const allPoints = items.flatMap(item => item.options?.map(([, points]) => points) ?? [item.points!]);
  const step = allPoints.every(Number.isInteger) ? 1 : 0.5;
  const range = (index: number) => {
    const next = bands[index + 1]?.min;
    if (next === undefined) return `${bands[index].min} or more`;
    return next - bands[index].min <= step ? String(bands[index].min) : `${bands[index].min} to ${next - step}`;
  };
  return {
    ...rest,
    fields: scoreFields(items),
    calculate: values => {
      const total = scoreTotal(items, values);
      const band = bands.filter(({ min }) => total >= min).pop() ?? bands[0];
      return {
        result: total,
        headline: band.label,
        interpretation: [alert?.(values, total), band.detail, scoreBreakdown(items, values), note].filter(Boolean).join('\n\n'),
        status: band.status,
      };
    },
    formula:
      `Add the points for each item:\n${scoreFormula(items)}\n\n` +
      `Total:\n${bands.map((band, index) => `• ${range(index)}: ${band.label}`).join('\n')}`,
    resultUnit,
  };
}
