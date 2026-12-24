import { number, measured, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig, UnitOption } from '@/calculators/types';
import { asEntered } from '@/calculators/units';

/** Base: mg/g. 1 mg/mmol is 8.84 mg/g. */
const ACR: UnitOption[] = [
  { value: 'mg/g', label: 'mg/g', factor: 1 },
  { value: 'mg/mmol', label: 'mg/mmol', factor: 8.84 },
];
const RISK: [string, CalculationStatus][] = [
  ['Low risk', 'success'],
  ['Moderately increased risk', 'warning'],
  ['High risk', 'danger'],
  ['Very high risk', 'danger'],
];

export const ckdStageConfig: CalculatorConfig = {
  id: 'ckd-stage',
  name: 'CKD Stage and Risk (KDIGO)',
  description: 'Stages chronic kidney disease from eGFR and urine albumin.',
  category: 'nephrology',
  fields: [
    number('egfr', 'eGFR', 1, 200, 'mL/min/1.73 m²'),
    measured('acr', 'Urine albumin-creatinine ratio', ACR, 0, 30000),
  ],
  calculate: v => {
    const egfr = num(v, 'egfr');
    const { value, unit } = asEntered(v, 'acr', ACR);
    const acr = round(value, 4);
    const [low, high] = unit === 'mg/mmol' ? [3, 30] : [30, 300];
    const a = acr < low ? 0 : acr <= high ? 1 : 2;
    const g = egfr >= 90 ? 0 : egfr >= 60 ? 1 : egfr >= 45 ? 2 : egfr >= 30 ? 3 : egfr >= 15 ? 4 : 5;
    const risk = [[0, 1, 2], [0, 1, 2], [1, 2, 3], [2, 3, 3], [3, 3, 3], [3, 3, 3]][g][a];
    const early = g < 2 && a === 0;
    return {
      result: g < 2 ? g + 1 : g === 2 || g === 3 ? 3 : g,
      headline: `${['G1', 'G2', 'G3a', 'G3b', 'G4', 'G5'][g]} A${a + 1}: ${RISK[risk][0].toLowerCase()}`,
      interpretation:
        (early
          ? 'Not chronic kidney disease unless there is other evidence of kidney damage, such as blood in the urine, an abnormal scan or a transplant.\n\n'
          : 'Chronic kidney disease only if present for more than 3 months.\n\n') +
        ['Check yearly if there are risk factors.', 'Check at least once a year.', 'Check at least twice a year.', 'Check three or more times a year, and refer to a kidney specialist.'][risk] +
        (early ? '' : '\n\n• Control blood pressure; give an ACE inhibitor or ARB if albumin is raised, and consider an SGLT2 inhibitor.\n• Avoid NSAIDs and herbal remedies that can harm the kidneys.\n• Adjust medicine doses to kidney function.') +
        (g === 5 ? '\n• Plan for dialysis, transplant or conservative care.' : ''),
      status: RISK[risk][1],
    };
  },
  formula: 'eGFR: G1 ≥ 90, G2 60 to 89, G3a 45 to 59, G3b 30 to 44, G4 15 to 29, G5 < 15\nAlbumin: A1 < 30 mg/g (3 mg/mmol), A2 30 to 300 (3 to 30), A3 > 300 (30)\n\nRisk is read from the KDIGO grid of G and A.',
  references: [
    'Kidney Disease: Improving Global Outcomes (KDIGO) CKD Work Group. KDIGO 2024 clinical practice guideline for the evaluation and management of chronic kidney disease. Kidney Int. 2024;105(4S):S117-S314.',
  ],
  resultUnit: 'G stage',
};

export default ckdStageConfig;
