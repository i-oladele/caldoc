import type { CalculatorValues } from '@/calculators/types';
import { WORKED_EXAMPLES } from '../workedExamples';

/**
 * One valid set of inputs per listed calculator, entered through the real form in
 * tests/screens/calculators.test.tsx. Most come from the reference cases in tests/calculators.test.ts;
 * calculators with worked examples (tests/workedExamples.ts) use the first of those.
 */
export const SAMPLE_INPUTS: Record<string, CalculatorValues> = {
  ...Object.fromEntries(Object.entries(WORKED_EXAMPLES).map(([id, [[values]]]) => [id, values])),
  abi: { rightAnkleSBP: '120', leftAnkleSBP: '100', rightArmSBP: '130', leftArmSBP: '140' },
  'cardiac-output': { vo2: '250', cao2: '20', cvo2: '15' },
  cha2ds2: { congestiveHF: true, hypertension: true, age: '80', diabetes: true, strokeTIA: true },
  'cha2ds2-vasc': { sex: 'female', ageGroup: '75plus', hypertension: true },
  framingham: {
    age: '55', sex: 'male', totalCholesterol: '213', hdlCholesterol: '50', systolicBP: '120',
    treatedBP: false, smoker: false, diabetes: false,
  },
  friedewald: { totalCholesterol: '200', hdl: '50', triglycerides: '150' },
  map: { systolic: '120', diastolic: '80' },
  qtc: { qt: '400', hr: '100', gender: 'male' },
  reynolds: {
    sex: 'male', age: '50', systolicBP: '120', totalCholesterol: '200', hdlCholesterol: '50',
    hsCRP: '1', smoker: 'no', familyHistory: 'no',
  },
  'estimated-blood-loss': { gender: 'male', weight: '70', preopHct: '45', postopHct: '30' },
  'lactate-clearance': { initialLactate: '4', repeatLactate: '2' },
  'shock-index': { heartRate: '120', systolicBP: '100' },
  sofa: {
    pao2: '11.2', pao2Unit: 'kPa', fio2: '42', respiratorySupport: true, platelets: '90', bilirubin: '43',
    bilirubinUnit: 'umol/L', map: '65', vasopressors: 'none', gcs: '13', creatinine: '194', creatinineUnit: 'umol/L',
    urineOutput: '300',
  },
  'glasgow-blatchford': {
    sex: 'male', bloodUreaUnit: 'mmol/L', bloodUrea: '10', hemoglobin: '11', systolicBP: '105', heartRate: '105', melena: true,
  },
  bmi: { weight: '70', height: '175' },
  bsa: { height: '170', weight: '70' },
  'estimated-blood-volume': { sex: 'male', height: '175', weight: '70' },
  ibw: { height: '180', sex: 'male' },
  hematocrit: { rbc: '5', mcv: '90', sex: 'male' },
  'wells-dvt': { activeCancer: true, legSwollen: true },
  'child-pugh': { bilirubin: '2.5', albumin: '3.0', inr: '1.8', ascites: 'mild', encephalopathy: 'none' },
  meld: { bilirubin: '2', inr: '1.5', creatinine: '1.2', sodium: '130' },
  'anion-gap': { sodium: '140', chloride: '104', bicarbonate: '24' },
  'corrected-anion-gap': { sodium: '140', chloride: '104', bicarbonate: '24', albumin: '2.5' },
  'corrected-calcium': { totalCalcium: '8', albumin: '2.5' },
  'serum-osmolality': { sodium: '140', glucose: '90', bun: '14' },
  'transferrin-saturation': { serumIron: '100', tibc: '300' },
  'creatinine-clearance': { age: '60', weight: '70', creatinine: '1', creatinineUnit: 'mg/dL', gender: 'male' },
  egfr: { age: '60', sex: 'male', creatinine: '1.2', creatinineUnit: 'mg/dL' },
  fen: { urineSodium: '40', serumSodium: '140', urineCreatinine: '100', serumCreatinine: '2' },
  trp: { serumPhosphorus: '3', serumCreatinine: '1', urinePhosphorus: '30', urineCreatinine: '100', urineVolume: '1.5' },
  gcs: { eyeOpening: '4', verbalResponse: '5', motorResponse: '6' },
  'gestational-age': { lmpDate: '2026-01-01', currentDate: '2026-03-12' },
  apgar: { appearance: '2', pulse: '2', grimace: '2', activity: '2', respiration: '2' },
  'bmi-percentile': { age: '10', sex: 'male', weight: '32', height: '138' },
  'child-dose': { adultDose: '500', age: '6' },
  'pediatric-gcs': { eyeOpening: '4', verbalResponse: '5', motorResponse: '6' },
  'gravity-infusion': { volume: '1000', time: '8', timeUnit: 'h', dropFactor: '20' },
  'infusion-rate': { dose: '5', doseUnit: 'mcg/kg/min', weight: '70', concentration: '80', concentrationUnit: 'mcg/mL' },
  naranjo: { q1: 'yes', q2: 'yes', q3: 'yes', q4: 'no', q5: 'no', q6: 'unknown', q7: 'unknown', q8: 'unknown', q9: 'unknown', q10: 'yes' },
  ahi: { totalEvents: '150', sleepDuration: '7' },
  'alveolar-gas': { fio2: '0.21', paco2: '40', pao2: '90' },
  'blood-oxygen': { hemoglobin: '15', saturation: '98', pao2: '100' },
  curb65: { confusion: true, urea: '25', respiratoryRate: '32', systolicBP: '85', diastolicBP: '55', age: '70' },
  'oxygenation-index': { fio2: '0.6', mean_airway_pressure: '15', pao2: '60' },
  'tidal-volume': { height: '178', heightUnit: 'cm', sex: 'M', desiredVolume: '6' },
  alvarado: {
    migratoryPain: true, anorexia: true, nauseaVomiting: true, tendernessRLQ: true,
    reboundTenderness: true, elevatedTemp: true, leukocytosis: true, leftShift: true,
  },
};
