import { formatResult, selectedUnit } from '@/calculators/form';
import type { CalculationResult, CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { SITE_URL } from '@/constants/links';
import { formatLongDate, parseIsoDate } from './dates';

/** "2 points (0–4)" */
export const resultValue = (config: CalculatorConfig, result: CalculationResult) =>
  `${formatResult(result.result)} ${result.resultUnit ?? config.resultUnit}`.trim();

/** A result as plain text for notes or a message: the result, what was entered, and where it came from. */
export function resultText(config: CalculatorConfig, values: CalculatorValues, result: CalculationResult): string {
  const inputs: string[] = [];
  for (const field of config.fields) {
    const value = values[field.id];
    if (field.type === 'checkbox') {
      inputs.push(`${field.label}: ${value === true ? 'Yes' : 'No'}`);
      continue;
    }
    if (typeof value !== 'string' || value.trim() === '') continue;
    if (field.type === 'date') {
      const date = parseIsoDate(value);
      inputs.push(`${field.label}: ${date === null ? value : formatLongDate(date)}`);
    } else if (field.options) {
      inputs.push(`${field.label}: ${field.options.find(option => option.value === value)?.label ?? value}`);
    } else {
      inputs.push(`${field.label}: ${value.trim()} ${selectedUnit(field, values)?.label ?? field.unit ?? ''}`.trim());
    }
  }

  const meaning = result.headline ?? result.interpretation.split('\n').find(line => line.trim());
  return [
    config.name,
    `Result: ${resultValue(config, result)}`,
    ...(meaning ? [meaning.trim()] : []),
    '',
    'Entered:',
    ...inputs.map(line => `- ${line}`),
    '',
    'Calculated with CalDoc, a decision aid. Check before use.',
    `${SITE_URL}/calculator/${config.id}`,
  ].join('\n');
}
