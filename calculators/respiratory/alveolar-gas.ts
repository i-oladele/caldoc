import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { PRESSURE } from '@/calculators/units';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));
const hasValue = (value: CalculatorValues[string]) => value !== undefined && String(value).trim() !== '';

const WATER_VAPOUR_MMHG = 47; // at 37 °C
/** mmHg per kPa. */
const KPA = 7.50062;
const DEFAULT_PB = 760;
const DEFAULT_R = 0.8;

/** Alveolar oxygen tension, PAO₂ = FiO₂ × (Pb − PH₂O) − PaCO₂ / R. */
export function alveolarPO2(fio2: number, paco2: number, pb = DEFAULT_PB, r = DEFAULT_R): number {
  return fio2 * (pb - WATER_VAPOUR_MMHG) - paco2 / r;
}

export const alveolarGasConfig: CalculatorConfig = {
  id: 'alveolar-gas',
  name: 'Alveolar Gas Equation',
  description: 'Calculates alveolar oxygen tension (PAO₂) and, if PaO₂ is given, the A–a gradient.',
  category: 'respiratory',
  fields: [
    {
      id: 'fio2',
      min: 0.21,
      max: 1,
      hint: 'As a fraction: 0.21 for room air, 1.0 for 100% oxygen.',
      type: 'number',
      label: 'Inspired Oxygen Fraction (FiO₂)',
      placeholder: 'Fraction, e.g. 0.21 for room air',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'paco2',
      units: PRESSURE,
      min: 5,
      max: 200,
      type: 'number',
      label: 'Arterial CO₂ (PaCO₂)',
      placeholder: 'Enter PaCO₂',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'pao2',
      units: PRESSURE,
      min: 10,
      max: 700,
      required: false,
      type: 'number',
      label: 'Arterial O₂ (PaO₂), optional',
      placeholder: 'Enter PaO₂ to get the A–a gradient',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'pb',
      units: PRESSURE,
      min: 250,
      max: 800,
      required: false,
      type: 'number',
      label: 'Barometric Pressure (Pb), optional',
      placeholder: 'Default 760 (sea level)',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'r',
      min: 0.6,
      max: 1.3,
      required: false,
      type: 'number',
      label: 'Respiratory Quotient (R), optional',
      placeholder: 'Default 0.8',
      keyboardType: 'decimal-pad',
    }
  ],
  calculate: (values: CalculatorValues) => {
    const fio2 = num(values.fio2);
    const paco2 = num(values.paco2);
    const pb = hasValue(values.pb) ? num(values.pb) : DEFAULT_PB;
    const r = hasValue(values.r) ? num(values.r) : DEFAULT_R;
    const pAO2 = alveolarPO2(fio2, paco2, pb, r);

    // Results are shown in kPa when PaCO₂ was entered in kPa.
    const kpa = values.paco2Unit === 'kPa';
    const show = (mmHg: number) => (kpa ? `${(mmHg / KPA).toFixed(1)} kPa` : `${mmHg.toFixed(1)} mmHg`);

    const lines = [
      `Barometric pressure ${show(pb)}, R ${r}`
    ];
    if (hasValue(values.pao2)) {
      const gradient = pAO2 - num(values.pao2);
      lines.push(`A–a gradient: ${show(gradient)}`);
      lines.push('', 'On room air, a normal A–a gradient is roughly (age ÷ 4) + 4 mmHg. The gradient rises with FiO₂, so this estimate applies to room air only.');
    } else {
      lines.push('', 'Enter PaO₂ to calculate the A–a gradient.');
    }

    return {
      result: Math.round((kpa ? pAO2 / KPA : pAO2) * 10) / 10,
      resultUnit: kpa ? 'kPa' : 'mmHg',
      interpretation: lines.join('\n')
    };
  },
  formula: 'PAO₂ = FiO₂ × (Pb − PH₂O) − PaCO₂ / R\n\n' +
    '• FiO₂: inspired oxygen fraction (0.21 on room air)\n' +
    '• Pb: barometric pressure (760 mmHg at sea level)\n' +
    '• PH₂O: water vapour pressure, 47 mmHg at 37 °C\n' +
    '• R: respiratory quotient (usually 0.8)\n\n' +
    'A–a gradient = PAO₂ − PaO₂',
  references: [
    'Curran-Everett D. A classic learning opportunity from Fenn, Rahn, and Otis (1946): the alveolar gas equation. Adv Physiol Educ. 2006;30(2):58-62.'
  ],
  resultUnit: 'mmHg'
};

export default alveolarGasConfig;
