import { CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));
const hasValue = (value: CalculatorValues[string]) => value !== undefined && String(value).trim() !== '';

const WATER_VAPOUR_MMHG = 47; // at 37 °C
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
  category: 'Respiratory',
  fields: [
    {
      id: 'fio2',
      type: 'number',
      label: 'Inspired Oxygen Fraction (FiO₂)',
      placeholder: 'Fraction, e.g. 0.21 for room air',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'paco2',
      type: 'number',
      label: 'Arterial CO₂ (PaCO₂)',
      placeholder: 'Enter PaCO₂',
      unit: 'mmHg',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'pao2',
      type: 'number',
      label: 'Arterial O₂ (PaO₂), optional',
      placeholder: 'Enter PaO₂ to get the A–a gradient',
      unit: 'mmHg',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'pb',
      type: 'number',
      label: 'Barometric Pressure (Pb), optional',
      placeholder: 'Default 760 (sea level)',
      unit: 'mmHg',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'r',
      type: 'number',
      label: 'Respiratory Quotient (R), optional',
      placeholder: 'Default 0.8',
      keyboardType: 'decimal-pad'
    }
  ],
  validate: (values: CalculatorValues) => {
    const errors: Record<string, string> = {};
    const fio2 = num(values.fio2);
    const paco2 = num(values.paco2);

    if (isNaN(fio2) || fio2 < 0.21 || fio2 > 1) {
      errors.fio2 = 'Enter FiO₂ as a fraction between 0.21 and 1.0';
    }
    if (isNaN(paco2) || paco2 < 5 || paco2 > 200) {
      errors.paco2 = 'PaCO₂ must be between 5 and 200 mmHg';
    }
    if (hasValue(values.pao2)) {
      const pao2 = num(values.pao2);
      if (isNaN(pao2) || pao2 < 10 || pao2 > 700) {
        errors.pao2 = 'PaO₂ must be between 10 and 700 mmHg';
      }
    }
    if (hasValue(values.pb)) {
      const pb = num(values.pb);
      if (isNaN(pb) || pb < 250 || pb > 800) {
        errors.pb = 'Barometric pressure must be between 250 and 800 mmHg';
      }
    }
    if (hasValue(values.r)) {
      const r = num(values.r);
      if (isNaN(r) || r < 0.6 || r > 1.3) {
        errors.r = 'Respiratory quotient must be between 0.6 and 1.3';
      }
    }
    return Object.keys(errors).length > 0 ? errors : null;
  },
  calculate: (values: CalculatorValues) => {
    const fio2 = num(values.fio2);
    const paco2 = num(values.paco2);
    const pb = hasValue(values.pb) ? num(values.pb) : DEFAULT_PB;
    const r = hasValue(values.r) ? num(values.r) : DEFAULT_R;
    const pAO2 = alveolarPO2(fio2, paco2, pb, r);

    const lines = [
      `PAO₂: ${pAO2.toFixed(1)} mmHg (Pb ${pb} mmHg, R ${r})`
    ];
    if (hasValue(values.pao2)) {
      const gradient = pAO2 - num(values.pao2);
      lines.push(`A–a gradient: ${gradient.toFixed(1)} mmHg`);
      lines.push('', 'On room air, a normal A–a gradient is roughly (age ÷ 4) + 4 mmHg. The gradient rises with FiO₂, so this estimate applies to room air only.');
    } else {
      lines.push('', 'Enter PaO₂ to calculate the A–a gradient.');
    }

    return {
      result: Math.round(pAO2 * 10) / 10,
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
