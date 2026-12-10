import { has, num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { asEntered, BILIRUBIN, CREATININE, PRESSURE } from '@/calculators/units';

/** Points for a value against ascending cut-offs: below the first scores 0, at or above the last scores 4. */
const band = (value: number, cutOffs: readonly number[]) => cutOffs.filter(cutOff => value >= cutOff).length;

/** SOFA organ scores (Vincent 1996), each 0–4. */
export function sofaScores(values: CalculatorValues) {
  // Respiratory: PaO₂/FiO₂ in mmHg. Scores of 3 and 4 require respiratory support.
  const pfRatio = num(values, 'pao2') / (num(values, 'fio2') / 100);
  let respiratory = pfRatio < 100 ? 4 : pfRatio < 200 ? 3 : pfRatio < 300 ? 2 : pfRatio < 400 ? 1 : 0;
  if (values.respiratorySupport !== true) respiratory = Math.min(respiratory, 2);

  // Coagulation: platelets ×10⁹/L (= ×10³/µL).
  const platelets = num(values, 'platelets');
  const coagulation = platelets < 20 ? 4 : platelets < 50 ? 3 : platelets < 100 ? 2 : platelets < 150 ? 1 : 0;

  // Liver: bilirubin, using the published µmol/L bands when entered in µmol/L.
  const bilirubin = asEntered(values, 'bilirubin', BILIRUBIN);
  const liver = bilirubin.unit === 'umol/L'
    ? (bilirubin.value > 204 ? 4 : bilirubin.value >= 102 ? 3 : bilirubin.value >= 33 ? 2 : bilirubin.value >= 20 ? 1 : 0)
    : band(bilirubin.value, [1.2, 2.0, 6.0, 12.0]);

  // Cardiovascular: vasopressor doses in µg/kg/min for at least 1 hour.
  const cardiovascular =
    values.vasopressors === 'high' ? 4 :
    values.vasopressors === 'moderate' ? 3 :
    values.vasopressors === 'low' ? 2 :
    num(values, 'map') < 70 ? 1 : 0;

  // Central nervous system: Glasgow Coma Scale.
  const gcs = num(values, 'gcs');
  const cns = gcs < 6 ? 4 : gcs < 10 ? 3 : gcs < 13 ? 2 : gcs < 15 ? 1 : 0;

  // Renal: the worse of the creatinine score and the urine output score.
  const creatinine = asEntered(values, 'creatinine', CREATININE);
  const creatinineScore = creatinine.unit === 'umol/L'
    ? (creatinine.value > 440 ? 4 : creatinine.value >= 300 ? 3 : creatinine.value >= 171 ? 2 : creatinine.value >= 110 ? 1 : 0)
    : band(creatinine.value, [1.2, 2.0, 3.5, 5.0]);
  const urineOutput = has(values, 'urineOutput') ? num(values, 'urineOutput') : null;
  const urineScore = urineOutput === null ? 0 : urineOutput < 200 ? 4 : urineOutput < 500 ? 3 : 0;
  const renal = Math.max(creatinineScore, urineScore);

  return { respiratory, coagulation, liver, cardiovascular, cns, renal, pfRatio };
}

const ORGAN_NAMES = {
  respiratory: 'Respiratory',
  coagulation: 'Coagulation',
  liver: 'Liver',
  cardiovascular: 'Cardiovascular',
  cns: 'Central nervous system',
  renal: 'Renal',
} as const;

export const sofaConfig: CalculatorConfig = {
  id: 'sofa',
  name: 'SOFA Score',
  description:
    'Sequential Organ Failure Assessment: scores dysfunction of six organ systems. Use the worst value of each in the past 24 hours.',
  category: 'critical-care',
  fields: [
    {
      id: 'pao2',
      type: 'number',
      label: 'PaO₂',
      min: 20,
      max: 700,
      units: PRESSURE,
      keyboardType: 'decimal-pad',
    },
    {
      id: 'fio2',
      type: 'number',
      label: 'FiO₂',
      min: 21,
      max: 100,
      unit: '%',
      hint: 'As a percentage: 21 for room air.',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'respiratorySupport',
      type: 'checkbox',
      label: 'On mechanical ventilation or other respiratory support',
      hint: 'Respiratory scores of 3 and 4 apply only with respiratory support.',
    },
    {
      id: 'platelets',
      type: 'number',
      label: 'Platelet count',
      min: 0,
      max: 2000,
      unit: '×10⁹/L',
      hint: 'The same number as ×10³/µL.',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'bilirubin',
      type: 'number',
      label: 'Bilirubin',
      min: 0.1,
      max: 80,
      units: BILIRUBIN,
      keyboardType: 'decimal-pad',
    },
    {
      id: 'map',
      type: 'number',
      label: 'Mean arterial pressure',
      min: 10,
      max: 200,
      unit: 'mmHg',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'vasopressors',
      type: 'select',
      label: 'Vasopressors (µg/kg/min, for at least 1 hour)',
      defaultValue: 'none',
      options: [
        { label: 'None', value: 'none' },
        { label: 'Dopamine ≤5 or dobutamine (any dose)', value: 'low' },
        { label: 'Dopamine >5, adrenaline ≤0.1 or noradrenaline ≤0.1', value: 'moderate' },
        { label: 'Dopamine >15, adrenaline >0.1 or noradrenaline >0.1', value: 'high' },
      ],
    },
    {
      id: 'gcs',
      type: 'number',
      label: 'Glasgow Coma Scale',
      min: 3,
      max: 15,
      keyboardType: 'number-pad',
    },
    {
      id: 'creatinine',
      type: 'number',
      label: 'Creatinine',
      min: 0.1,
      max: 25,
      units: CREATININE,
      keyboardType: 'decimal-pad',
    },
    {
      id: 'urineOutput',
      type: 'number',
      label: 'Urine output over 24 hours (optional)',
      min: 0,
      max: 15000,
      unit: 'mL/day',
      required: false,
      keyboardType: 'number-pad',
    },
  ],
  calculate: (values: CalculatorValues) => {
    const { pfRatio, ...scores } = sofaScores(values);
    const organs = Object.keys(scores) as (keyof typeof scores)[];
    const total = organs.reduce((sum, organ) => sum + scores[organ], 0);
    const failing = organs.filter(organ => scores[organ] >= 3);

    const status: CalculationStatus = failing.length > 0 ? 'danger' : total >= 2 ? 'warning' : 'success';
    const pfInKpa = values.pao2Unit === 'kPa';

    return {
      result: total,
      status,
      interpretation:
        organs.map(organ => `• ${ORGAN_NAMES[organ]}: ${scores[organ]}`).join('\n') +
        `\n\nPaO₂/FiO₂: ${pfInKpa ? `${(pfRatio / 7.50062).toFixed(1)} kPa` : `${Math.round(pfRatio)} mmHg`}\n` +
        (failing.length > 0
          ? `Organ failure (3 or 4 points): ${failing.map(organ => ORGAN_NAMES[organ].toLowerCase()).join(', ')}.\n`
          : 'No organ scores 3 or more.\n') +
        '\nIn suspected infection, a rise of 2 or more points from the patient\'s baseline indicates sepsis (Sepsis-3). ' +
        'Assume a baseline of 0 unless the patient has known pre-existing organ dysfunction. ' +
        'Repeat the score over time: the trend matters more than a single value.',
    };
  },
  formula:
    'Each organ scores 0–4; the SOFA score is the sum (0–24).\n\n' +
    'Respiratory, PaO₂/FiO₂ (mmHg): ≥400 = 0; <400 = 1; <300 = 2; <200 with respiratory support = 3; <100 with respiratory support = 4\n\n' +
    'Coagulation, platelets ×10⁹/L: ≥150 = 0; <150 = 1; <100 = 2; <50 = 3; <20 = 4\n\n' +
    'Liver, bilirubin: <1.2 mg/dL (<20 µmol/L) = 0; 1.2–1.9 (20–32) = 1; 2.0–5.9 (33–101) = 2; 6.0–11.9 (102–204) = 3; ≥12 (>204) = 4\n\n' +
    'Cardiovascular (µg/kg/min for at least 1 hour): MAP ≥70 mmHg = 0; MAP <70 = 1; dopamine ≤5 or dobutamine (any dose) = 2; ' +
    'dopamine >5, adrenaline ≤0.1 or noradrenaline ≤0.1 = 3; dopamine >15, adrenaline >0.1 or noradrenaline >0.1 = 4\n\n' +
    'Central nervous system, GCS: 15 = 0; 13–14 = 1; 10–12 = 2; 6–9 = 3; <6 = 4\n\n' +
    'Renal, the worse of: creatinine <1.2 mg/dL (<110 µmol/L) = 0; 1.2–1.9 (110–170) = 1; 2.0–3.4 (171–299) = 2; ' +
    '3.5–4.9 (300–440) or urine output <500 mL/day = 3; ≥5.0 (>440) or urine output <200 mL/day = 4',
  references: [
    'Vincent JL, Moreno R, Takala J, et al. The SOFA (Sepsis-related Organ Failure Assessment) score to describe organ dysfunction/failure. Intensive Care Med. 1996;22(7):707-710.',
    'Vincent JL, de Mendonça A, Cantraine F, et al. Use of the SOFA score to assess the incidence of organ dysfunction/failure in intensive care units: results of a multicenter, prospective study. Crit Care Med. 1998;26(11):1793-1800.',
    'Singer M, Deutschman CS, Seymour CW, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA. 2016;315(8):801-810.',
  ],
  resultUnit: 'points (0–24)',
};

export default sofaConfig;
