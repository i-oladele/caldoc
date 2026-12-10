import { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));
const hasValue = (value: CalculatorValues[string]) => value !== undefined && String(value).trim() !== '';

export interface MeldScores {
  meld: number;
  meldNa: number | null;
}

/**
 * MELD and MELD-Na as defined in OPTN policy (in use until MELD 3.0 replaced it in 2023).
 * Lab values below 1.0 are set to 1.0; creatinine is capped at 4.0 mg/dL and set to 4.0 for patients on dialysis.
 * Sodium is bounded to 125–137 mmol/L and the sodium correction applies only when MELD is above 11.
 */
export function meldScores(
  bilirubin: number,
  inr: number,
  creatinine: number,
  onDialysis: boolean,
  sodium: number | null
): MeldScores {
  const bili = Math.max(bilirubin, 1);
  const inrBounded = Math.max(inr, 1);
  const cr = onDialysis ? 4 : Math.min(Math.max(creatinine, 1), 4);

  const meldI = 0.957 * Math.log(cr) + 0.378 * Math.log(bili) + 1.12 * Math.log(inrBounded) + 0.643;
  const meld = Math.min(40, Math.max(6, Math.round(meldI * 10)));

  if (sodium === null) {
    return { meld, meldNa: null };
  }

  const na = Math.min(Math.max(sodium, 125), 137);
  const corrected = meld > 11 ? meld + 1.32 * (137 - na) - 0.033 * meld * (137 - na) : meld;
  const meldNa = Math.min(40, Math.max(6, Math.round(corrected)));
  return { meld, meldNa };
}

/** 3-month mortality on the liver transplant waiting list, by MELD band (Wiesner et al. 2003). */
function mortalityBand(score: number): string {
  if (score <= 9) return '1.9%';
  if (score <= 19) return '6.0%';
  if (score <= 29) return '19.6%';
  if (score <= 39) return '52.6%';
  return '71.3%';
}

export const meldConfig: CalculatorConfig = {
  id: 'meld',
  name: 'MELD Score (with MELD-Na)',
  description: 'Model for End-Stage Liver Disease: estimates 3-month mortality in chronic liver disease.',
  category: 'Hepatology',
  fields: [
    {
      id: 'bilirubin',
      type: 'number',
      label: 'Total Bilirubin',
      placeholder: 'Enter total bilirubin',
      unit: 'mg/dL',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'inr',
      type: 'number',
      label: 'INR',
      placeholder: 'Enter INR',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'creatinine',
      type: 'number',
      label: 'Creatinine',
      placeholder: 'Enter creatinine',
      unit: 'mg/dL',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'onDialysis',
      type: 'checkbox',
      label: 'Dialysis at least twice in the past week, or CVVHD for 24 hours in the past week'
    },
    {
      id: 'sodium',
      type: 'number',
      label: 'Sodium (optional, for MELD-Na)',
      placeholder: 'Enter sodium',
      unit: 'mmol/L',
      keyboardType: 'decimal-pad'
    }
  ],
  validate: (values: CalculatorValues) => {
    const errors: Record<string, string> = {};
    const bilirubin = num(values.bilirubin);
    const inr = num(values.inr);
    const creatinine = num(values.creatinine);

    if (isNaN(bilirubin) || bilirubin <= 0 || bilirubin > 80) {
      errors.bilirubin = 'Bilirubin must be between 0 and 80 mg/dL';
    }
    if (isNaN(inr) || inr <= 0 || inr > 20) {
      errors.inr = 'INR must be between 0 and 20';
    }
    if (values.onDialysis !== true && (isNaN(creatinine) || creatinine <= 0 || creatinine > 25)) {
      errors.creatinine = 'Creatinine must be between 0 and 25 mg/dL';
    }
    if (hasValue(values.sodium)) {
      const sodium = num(values.sodium);
      if (isNaN(sodium) || sodium < 100 || sodium > 180) {
        errors.sodium = 'Sodium must be between 100 and 180 mmol/L';
      }
    }
    return Object.keys(errors).length > 0 ? errors : null;
  },
  calculate: (values: CalculatorValues) => {
    const onDialysis = values.onDialysis === true;
    const sodium = hasValue(values.sodium) ? num(values.sodium) : null;
    const { meld, meldNa } = meldScores(
      num(values.bilirubin),
      num(values.inr),
      onDialysis ? 4 : num(values.creatinine),
      onDialysis,
      sodium
    );

    const score = meldNa ?? meld;
    let status: CalculationStatus;
    if (score < 10) status = 'success';
    else if (score < 20) status = 'warning';
    else status = 'danger';

    const lines = [
      `MELD: ${meld}`,
      meldNa !== null ? `MELD-Na: ${meldNa}` : 'MELD-Na: enter sodium to calculate',
      '',
      `Estimated 3-month mortality for a score of ${score}: ${mortalityBand(score)} (patients on the liver transplant waiting list; Wiesner 2003).`,
      'Since 2023, US liver allocation (OPTN) uses MELD 3.0, which also includes sex and albumin.'
    ];

    return {
      result: score,
      status,
      interpretation: lines.join('\n')
    };
  },
  formula: 'MELD = 10 × [0.957 × ln(creatinine) + 0.378 × ln(bilirubin) + 1.120 × ln(INR) + 0.643], rounded\n' +
           '• Values below 1.0 are set to 1.0\n' +
           '• Creatinine is capped at 4.0 mg/dL, and set to 4.0 for patients on dialysis (≥2 times in the past week, or CVVHD for 24 hours)\n' +
           '• Score range 6–40\n\n' +
           'MELD-Na (applied when MELD > 11):\n' +
           'MELD-Na = MELD + 1.32 × (137 − Na) − [0.033 × MELD × (137 − Na)]\n' +
           '• Sodium is bounded to 125–137 mmol/L\n\n' +
           '3-month waiting-list mortality by score (Wiesner 2003): ≤9: 1.9%, 10–19: 6.0%, 20–29: 19.6%, 30–39: 52.6%, ≥40: 71.3%',
  references: [
    'Kamath PS, Wiesner RH, Malinchoc M, et al. A model to predict survival in patients with end-stage liver disease. Hepatology. 2001;33(2):464-470.',
    'Wiesner R, Edwards E, Freeman R, et al. Model for end-stage liver disease (MELD) and allocation of donor livers. Gastroenterology. 2003;124(1):91-96.',
    'Kim WR, Biggins SW, Kremers WK, et al. Hyponatremia and mortality among patients on the liver-transplant waiting list. N Engl J Med. 2008;359(10):1018-1026.',
    'Kim WR, Mannalithara A, Heimbach JK, et al. MELD 3.0: The Model for End-Stage Liver Disease Updated for the Modern Era. Gastroenterology. 2021;161(6):1887-1895.'
  ],
  resultUnit: 'points'
};

export default meldConfig;
