import type { CalculatorValues } from '@/calculators/types';

/**
 * Worked examples for each calculator: inputs, the expected number, and words the headline must
 * contain. The numbers were worked out from the published formula or table, not copied from the
 * app. Several sit exactly on a cut-off, where mistakes are easiest to make.
 *
 * The first example for each calculator is also entered through the real form on screen
 * (tests/screens/calculators.test.tsx).
 */
export type Example = [values: CalculatorValues, result: number, headline?: string];

/** The same answer for each of several questions. */
const all = (ids: string, value: string | boolean): CalculatorValues =>
  Object.fromEntries(ids.split(' ').map(id => [id, value]));

const PHQ = 'interest mood sleep energy appetite failure concentration movement selfHarm';
const GAD = 'nervous control worry relaxing restless irritable afraid';
const BALLARD = 'posture squareWindow armRecoil poplitealAngle scarfSign heelToEar skin lanugo plantar breast eyeEar genitals';
const NIHSS = 'loc questions commands gaze visual facial leftArm rightArm leftLeg rightLeg ataxia sensory language dysarthria neglect';
const IPSS = 'emptying frequencyScore intermittency urgency stream straining nocturia';
const ROBSON = { parity: 'none', fetuses: 'one', lie: 'cephalic', gestation: 'term', onset: 'spontaneous' };
const NEWS = { respiratoryRate: '16', scale: '1', spo2: '98', air: 'air', systolic: '120', pulse: '70', consciousness: 'alert', temperature: '37' };
const JONES = { population: 'high', episode: 'first', strep: true, joints: 'none' };
const AKI = { baseline: '1', current: '1', urine: '0' };

export const WORKED_EXAMPLES: Record<string, Example[]> = {
  // Infectious disease
  'malaria-parasite-density': [
    [{ parasites: '40', wbcCounted: '200', wbc: '6000' }, 1200, 'Below'],
    [{ parasites: '12500', wbcCounted: '200', wbc: '8000' }, 500000, 'Hyperparasitaemia'],
    [{ parasites: '0', wbcCounted: '500', wbc: '8000' }, 0, 'No parasites'],
  ],
  'severe-malaria': [
    [{ prostration: true, anaemia: true }, 2, 'Severe malaria'],
    [{}, 0, 'No severe features'],
  ],
  'artesunate-dose': [
    [{ weight: '10', route: 'iv' }, 30, '30 mg = 3 mL IV'],
    [{ weight: '19.9', route: 'im' }, 59.7, 'IM'],
    [{ weight: '20', route: 'iv' }, 48, '48 mg = 4.8 mL'],
    [{ weight: '60', route: 'im' }, 144, '144 mg = 7.2 mL IM'],
  ],
  'quinine-dose': [
    [{ weight: '60' }, 1200, 'then 600 mg every 8 hours'],
    [{ weight: '60', recentQuinine: true }, 600, 'No loading dose'],
  ],
  'artemether-lumefantrine': [
    [{ weight: '15' }, 2, '12 in total'],
    [{ weight: '5' }, 1],
    [{ weight: '14.9' }, 1],
    [{ weight: '24.9' }, 2],
    [{ weight: '25' }, 3],
    [{ weight: '35' }, 4, '24 in total'],
  ],
  'artesunate-amodiaquine': [
    [{ weight: '20' }, 1, '100/270 mg'],
    [{ weight: '4.5' }, 1, '25/67.5 mg'],
    [{ weight: '9' }, 1, '50/135 mg'],
    [{ weight: '36' }, 2, '2 tablets of 100/270 mg'],
  ],
  'dihydroartemisinin-piperaquine': [
    [{ weight: '20' }, 60, '480 mg piperaquine'],
    [{ weight: '7.9' }, 20],
    [{ weight: '8' }, 30],
    [{ weight: '11' }, 40],
    [{ weight: '17' }, 60],
    [{ weight: '25' }, 80],
    [{ weight: '36' }, 120],
    [{ weight: '60' }, 160],
    [{ weight: '80' }, 200, '1600 mg piperaquine'],
  ],
  qsofa: [
    [{ respiratoryRate: true, systolic: true }, 2, 'High risk'],
    [{ mentation: true }, 1, 'Lower risk'],
  ],
  sirs: [
    [{ temperature: true, heartRate: true }, 2, 'criteria met'],
    [{ temperature: true }, 1, 'not met'],
  ],
  centor: [
    [{ age: '-1', fever: true, noCough: true, nodes: true, tonsils: true }, 3, '28 to 35%'],
    [{ age: '1', fever: true, noCough: true, nodes: true, tonsils: true }, 5, 'High'],
    [{ age: '-1' }, -1, '1 to 2.5%'],
  ],
  'tb-symptom-screen': [
    [{ cough: true }, 1, 'positive'],
    [{}, 0, 'negative'],
  ],
  'duke-criteria': [
    [{ bloodCultures: true, fever: true, vascular: true, predisposition: true }, 1, 'Definite'],
    [{ bloodCultures: true, endocardial: true }, 2, 'Definite'],
    [{ bloodCultures: true, fever: true, vascular: true }, 1, 'Possible'],
    [{ endocardial: true }, 1, 'not met'],
    [{ predisposition: true, fever: true, vascular: true, immunological: true, microbiological: true }, 0, 'Definite'],
    [{ predisposition: true, fever: true, vascular: true }, 0, 'Possible'],
  ],
  'jones-criteria': [
    [{ ...JONES, joints: 'monoarthritis', fever: true, inflammation: true }, 1, 'Criteria met'],
    // One swollen joint is a criterion only in moderate or high-risk populations.
    [{ ...JONES, population: 'low', joints: 'monoarthritis', fever: true, inflammation: true }, 0, 'not met'],
    [{ ...JONES, strep: false, carditis: true, chorea: true }, 2, 'no evidence of streptococcal'],
    // The PR interval does not count when carditis is present.
    [{ ...JONES, carditis: true, prInterval: true, fever: true }, 1, 'not met'],
    [{ ...JONES, episode: 'recurrent', joints: 'monoarthralgia', fever: true, inflammation: true }, 0, 'Criteria met'],
  ],
  'dakar-tetanus': [
    [{ incubation: true, onset: true, spasms: true, fever: true }, 4, 'Severe: mortality 20 to 40%'],
    [{ spasms: true }, 1, 'Mild'],
    [{ spasms: true, fever: true, tachycardia: true }, 3, 'Moderate'],
    [{ incubation: true, onset: true, entry: true, spasms: true, fever: true, tachycardia: true }, 6, 'Very severe'],
  ],
  'who-rehydration': [
    [{ weight: '10', age: 'older', dehydration: 'some' }, 750, 'Plan B'],
    [{ weight: '8', age: 'infant', dehydration: 'severe' }, 800, 'over 6 hours'],
    [{ weight: '50', age: 'older', dehydration: 'severe' }, 5000, 'over 3 hours'],
  ],

  'rabies-immunoglobulin': [
    [{ weight: '60', product: 'human', strength: '150' }, 1200, '1200 IU = 8 mL'],
    [{ weight: '20', product: 'equine', strength: '300' }, 800, '800 IU = 2.7 mL'],
  ],

  // Mental health
  'phq-9': [
    [all(PHQ, '1'), 9, 'Mild'],
    [{ ...all(PHQ, '1'), mood: '2' }, 10, 'Moderate depression'],
    [all(PHQ, '3'), 27, 'Severe'],
  ],
  'gad-7': [
    [all(GAD, '2'), 14, 'Moderate'],
    [{ ...all(GAD, '2'), worry: '3' }, 15, 'Severe'],
  ],
  'audit-c': [
    [{ sex: 'female', frequency: '1', quantity: '1', binge: '1' }, 3, 'positive'],
    [{ sex: 'male', frequency: '1', quantity: '1', binge: '1' }, 3, 'negative'],
    [{ sex: 'male', frequency: '2', quantity: '1', binge: '1' }, 4, 'positive'],
  ],

  // Paediatrics
  'weight-by-age': [
    [{ age: '5', ageUnit: 'years' }, 18],
    [{ age: '6', ageUnit: 'months' }, 7],
    [{ age: '12', ageUnit: 'months' }, 10],
    [{ age: '5.5', ageUnit: 'years' }, 18],
    [{ age: '6', ageUnit: 'years' }, 25],
    [{ age: '10', ageUnit: 'years' }, 37],
  ],
  'maintenance-fluids': [
    [{ weight: '25' }, 1600, '67 mL an hour'],
    [{ weight: '10' }, 1000],
    [{ weight: '15' }, 1250],
    [{ weight: '20' }, 1500],
  ],
  muac: [
    [{ muac: '11.5', muacUnit: 'cm' }, 11.5, 'Moderate'],
    [{ muac: '114', muacUnit: 'mm' }, 11.4, 'Severe'],
    [{ muac: '12.4', muacUnit: 'cm' }, 12.4, 'Moderate'],
    [{ muac: '12.5', muacUnit: 'cm' }, 12.5, 'No acute malnutrition'],
    [{ muac: '13', muacUnit: 'cm', oedema: true }, 13, 'Severe acute malnutrition (oedema)'],
  ],
  'therapeutic-feeds': [
    [{ weight: '8', phase: 'f75', interval: '3' }, 130, '8 feeds a day'],
    [{ weight: '8', phase: 'f75oedema', interval: '3' }, 100],
    [{ weight: '6', phase: 'f75', interval: '2' }, 65, '12 feeds a day'],
    [{ weight: '8', phase: 'f100', interval: '4' }, 200, '200 to 293 mL'],
  ],
  resomal: [[{ weight: '8' }, 40, '40 mL every 30 minutes']],
  'pediatric-transfusion': [
    [{ weight: '10', hemoglobin: '6', hemoglobinUnit: 'g/dL', target: '10', targetUnit: 'g/dL', donorHct: '60' }, 200, '20 mL/kg'],
    // Davies 2007: at a haematocrit of 0.6, 10 mL/kg raises Hb by 2 g/dL.
    [{ weight: '12', hemoglobin: '80', hemoglobinUnit: 'g/L', target: '100', targetUnit: 'g/L', donorHct: '60' }, 120, '10 mL/kg'],
  ],
  'silverman-andersen': [
    [{ chest: '1', intercostal: '1', xiphoid: '1', nares: '0', grunt: '1' }, 4, 'Moderate'],
    [{ chest: '2', intercostal: '2', xiphoid: '1', nares: '1', grunt: '1' }, 7, 'Severe'],
  ],
  downes: [
    [{ respiratoryRate: '1', retractions: '1', cyanosis: '1', airEntry: '1', grunting: '0' }, 4, 'Respiratory distress'],
    [{ respiratoryRate: '2', retractions: '2', cyanosis: '2', airEntry: '1', grunting: '1' }, 8, 'Impending'],
    [{ respiratoryRate: '1', retractions: '1', cyanosis: '1', airEntry: '0', grunting: '0' }, 3, 'No or mild'],
  ],
  // Ballard's table: a score of 35 is 38 weeks, 25 is 34 weeks, 50 is 44 weeks.
  'new-ballard': [
    [{ ...all(BALLARD, '3'), posture: '2' }, 38, 'Score 35: term'],
    [{ ...all(BALLARD, '2'), posture: '3' }, 34, 'Score 25: moderate to late preterm'],
    [{ ...all(BALLARD, '4'), poplitealAngle: '5', skin: '5' }, 44, 'Score 50: post-term'],
    [all(BALLARD, '0'), 24, 'Score 0: extremely preterm'],
  ],
  'thompson-hie': [
    [{ tone: '2', consciousness: '2', fits: '1', posture: '2', moro: '2', grasp: '1', suck: '2', respiration: '0', fontanelle: '0' }, 12, 'Moderate'],
    [{ tone: '3', consciousness: '3', fits: '2', posture: '3', moro: '2', grasp: '2', suck: '2', respiration: '3', fontanelle: '2' }, 22, 'Severe'],
  ],
  'exchange-transfusion': [
    [{ weight: '3', maturity: '80', volumes: '2' }, 480, 'up to 15 mL'],
    [{ weight: '1.5', maturity: '100', volumes: '2' }, 300],
  ],
  'glucose-infusion-rate': [
    [{ weight: '3', rate: '10', concentration: '10' }, 5.6, 'Usual newborn range'],
    [{ weight: '2', rate: '4', concentration: '10' }, 3.3, 'Below'],
  ],
  blantyre: [
    [{ eyes: '0', motor: '1', verbal: '1' }, 2, 'Unrousable coma'],
    [{ eyes: '1', motor: '1', verbal: '1' }, 3, 'Reduced'],
    [{ eyes: '1', motor: '2', verbal: '2' }, 5, 'Fully conscious'],
  ],
  'bedside-schwartz': [
    [{ height: '100', creatinine: '0.5', creatinineUnit: 'mg/dL' }, 83, 'G2'],
    [{ height: '100', creatinine: '44.2', creatinineUnit: 'umol/L' }, 83, 'G2'],
    [{ height: '120', creatinine: '4', creatinineUnit: 'mg/dL' }, 12, 'G5'],
  ],
  'ett-size': [
    [{ age: '4', cuff: 'uncuffed' }, 5, '14 cm at the lips'],
    [{ age: '4', cuff: 'cuffed' }, 4.5, 'cuffed'],
  ],
  'childhood-pneumonia': [
    [{ age: '6', ageUnit: 'months', respiratoryRate: '50' }, 50, 'Pneumonia'],
    [{ age: '6', ageUnit: 'months', respiratoryRate: '49' }, 49, 'No pneumonia'],
    [{ age: '12', ageUnit: 'months', respiratoryRate: '40' }, 40, 'Pneumonia'],
    [{ age: '1', ageUnit: 'months', respiratoryRate: '59' }, 59, 'No pneumonia'],
    [{ age: '1', ageUnit: 'months', respiratoryRate: '60' }, 60, 'Possible serious bacterial infection'],
    [{ age: '3', ageUnit: 'years', respiratoryRate: '30', indrawing: true }, 30, 'Pneumonia'],
    [{ age: '3', ageUnit: 'years', respiratoryRate: '30', dangerSign: true }, 30, 'Severe pneumonia'],
  ],

  // Obstetrics
  bishop: [
    [{ dilatation: '2', effacement: '2', station: '2', consistency: '1', position: '1' }, 8, 'Favourable'],
    [{ dilatation: '1', effacement: '1', station: '1', consistency: '1', position: '1' }, 5, 'Unfavourable'],
  ],
  johnson: [
    [{ fundalHeight: '36', station: '12' }, 3720, 'Usual range'],
    [{ fundalHeight: '36', station: '12', over90: true }, 3565],
    [{ fundalHeight: '40', station: '13' }, 4185, 'Large'],
    [{ fundalHeight: '28', station: '13' }, 2325, 'Low'],
  ],
  dare: [
    [{ fundalHeight: '36', girth: '100' }, 3600, 'Usual range'],
    [{ fundalHeight: '40', girth: '100' }, 4000, 'Large'],
  ],
  hadlock: [
    [{ bpd: '90', bpdUnit: 'mm', hc: '320', hcUnit: 'mm', ac: '340', acUnit: 'mm', fl: '70', flUnit: 'mm' }, 3104, '3.1 kg'],
    [{ bpd: '9', bpdUnit: 'cm', hc: '32', hcUnit: 'cm', ac: '34', acUnit: 'cm', fl: '7', flUnit: 'cm' }, 3104],
  ],
  'obstetric-shock-index': [
    [{ heartRate: '120', systolic: '100' }, 1.2, 'Raised'],
    [{ heartRate: '90', systolic: '100' }, 0.9, 'Raised'],
    [{ heartRate: '80', systolic: '110' }, 0.73, 'Below'],
    [{ heartRate: '136', systolic: '80' }, 1.7, 'Very high'],
  ],
  'amniotic-fluid-index': [
    [{ q1: '3', q2: '4', q3: '3', q4: '2' }, 12, 'Normal'],
    [{ q1: '1', q2: '1', q3: '1', q4: '2' }, 5, 'Oligohydramnios'],
    [{ q1: '6', q2: '6', q3: '6', q4: '6' }, 24, 'Polyhydramnios'],
  ],
  'biophysical-profile': [
    [{ breathing: true, movement: true, tone: true, fluid: true }, 8, 'Normal'],
    [{ movement: true, tone: true, fluid: true }, 6, 'Equivocal'],
    [{ tone: true, fluid: true }, 4, 'Abnormal'],
  ],
  robson: [
    [ROBSON, 1, 'Group 1'],
    [{ ...ROBSON, onset: 'induced' }, 2],
    [{ ...ROBSON, parity: 'vaginal' }, 3],
    [{ ...ROBSON, parity: 'vaginal', onset: 'prelabour' }, 4],
    [{ ...ROBSON, parity: 'caesarean', onset: 'induced' }, 5],
    [{ ...ROBSON, lie: 'breech', gestation: 'preterm' }, 6],
    [{ ...ROBSON, lie: 'breech', parity: 'caesarean' }, 7],
    [{ ...ROBSON, fetuses: 'multiple', lie: 'transverse' }, 8],
    [{ ...ROBSON, lie: 'transverse', gestation: 'preterm' }, 9],
    [{ ...ROBSON, parity: 'caesarean', gestation: 'preterm' }, 10],
  ],
  'flamm-vbac': [
    [{ age: true, vaginalBirth: '4', reason: true, effacement: '1', dilatation: true }, 9, '95%'],
    [{ age: true, vaginalBirth: '0', effacement: '0' }, 2, '49%'],
    [{ age: true, vaginalBirth: '1', reason: true, effacement: '1' }, 5, 'Roughly 80 to 90%'],
  ],
  minipiers: [
    [{ parity: 'none', gestation: '32', systolic: '170', protein: '3', headache: true }, 14.8, 'Below the high-risk'],
    [{ parity: 'multiparous', gestation: '36', systolic: '150', protein: '0' }, 4, 'Below the high-risk'],
    [{ parity: 'none', gestation: '28', systolic: '180', protein: '4', bleeding: true, chest: true }, 54, 'High risk'],
  ],
  'gestational-diabetes': [
    [{ fasting: '5.1', fastingUnit: 'mmol/L', oneHour: '9.9', oneHourUnit: 'mmol/L', twoHour: '8.4', twoHourUnit: 'mmol/L' }, 1, 'Gestational diabetes'],
    [{ fasting: '92', fastingUnit: 'mg/dL' }, 1, 'Gestational diabetes'],
    [{ fasting: '5', fastingUnit: 'mmol/L', oneHour: '9.9', oneHourUnit: 'mmol/L', twoHour: '8.4', twoHourUnit: 'mmol/L' }, 0, 'Normal test'],
    [{ fasting: '5', fastingUnit: 'mmol/L' }, 0, 'incomplete'],
    [{ fasting: '5', fastingUnit: 'mmol/L', oneHour: '10', oneHourUnit: 'mmol/L', twoHour: '8.5', twoHourUnit: 'mmol/L' }, 2, 'Gestational diabetes'],
    [{ fasting: '7', fastingUnit: 'mmol/L' }, 1, 'Diabetes in pregnancy'],
    [{ fasting: '125', fastingUnit: 'mg/dL' }, 1, 'Gestational diabetes'],
    [{ fasting: '126', fastingUnit: 'mg/dL' }, 1, 'Diabetes in pregnancy'],
    [{ fasting: '90', fastingUnit: 'mg/dL', twoHour: '11.1', twoHourUnit: 'mmol/L' }, 1, 'Diabetes in pregnancy'],
  ],
  'preeclampsia-aspirin': [
    [{ firstPregnancy: true, multiple: true }, 2, 'advise aspirin'],
    [{ firstPregnancy: true }, 1, 'not indicated'],
    [{ hypertension: true }, 1, 'advise aspirin'],
  ],

  // Haematology
  'red-cell-indices': [
    [{ hemoglobin: '10', hemoglobinUnit: 'g/dL', pcv: '30', rbc: '4' }, 75, 'Microcytic, hypochromic'],
    [{ hemoglobin: '150', hemoglobinUnit: 'g/L', pcv: '45', rbc: '5' }, 90, 'Normocytic'],
  ],
  'neutrophil-count': [
    [{ wbc: '4', neutrophils: '50', bands: '10' }, 2.4, 'Normal'],
    [{ wbc: '1', neutrophils: '50' }, 0.5, 'Moderate'],
    [{ wbc: '0.8', neutrophils: '40' }, 0.32, 'Severe'],
  ],
  'reticulocyte-index': [
    [{ reticulocytes: '9', pcv: '25' }, 2.5, 'Borderline'],
    [{ reticulocytes: '2', pcv: '30' }, 0.89, 'Inadequate'],
  ],
  mentzer: [
    [{ mcv: '65', rbc: '5.5' }, 11.8, 'thalassaemia'],
    [{ mcv: '70', rbc: '3.5' }, 20, 'iron deficiency'],
  ],
  'iron-deficit': [
    [{ weight: '60', hemoglobin: '8', hemoglobinUnit: 'g/dL', target: '15', targetUnit: 'g/dL' }, 1508, '500 mg for stores'],
    [{ weight: '20', hemoglobin: '80', hemoglobinUnit: 'g/L', target: '130', targetUnit: 'g/L' }, 540, '300 mg for stores'],
  ],
  'genotype-inheritance': [
    [{ parent1: 'AS', parent2: 'AS' }, 25, '25% chance'],
    [{ parent1: 'AA', parent2: 'SS' }, 0, 'No sickle cell disease'],
    [{ parent1: 'AS', parent2: 'AC' }, 25],
    [{ parent1: 'AS', parent2: 'SS' }, 50],
    [{ parent1: 'SC', parent2: 'SC' }, 75],
    [{ parent1: 'SS', parent2: 'CC' }, 100],
    [{ parent1: 'AC', parent2: 'AC' }, 0],
  ],
  hydroxyurea: [
    [{ weight: '20', group: 'child' }, 400, '20 mg/kg'],
    [{ weight: '60', group: 'adult' }, 900],
    [{ weight: '60', group: 'adult', renal: true }, 450],
  ],
  'anaemia-severity': [
    [{ group: 'trimester2', hemoglobin: '10.4', hemoglobinUnit: 'g/dL' }, 10.4, 'Mild'],
    [{ group: 'trimester2', hemoglobin: '105', hemoglobinUnit: 'g/L' }, 10.5, 'No anaemia'],
    [{ group: 'trimester2', hemoglobin: '94', hemoglobinUnit: 'g/L' }, 9.4, 'Moderate'],
    [{ group: '6-23m', hemoglobin: '6.9', hemoglobinUnit: 'g/dL' }, 6.9, 'Severe'],
    [{ group: '6-23m', hemoglobin: '10.5', hemoglobinUnit: 'g/dL' }, 10.5, 'No anaemia'],
    [{ group: '24-59m', hemoglobin: '10.5', hemoglobinUnit: 'g/dL' }, 10.5, 'Mild'],
    [{ group: 'woman', hemoglobin: '7.9', hemoglobinUnit: 'g/dL' }, 7.9, 'Severe'],
    [{ group: 'man', hemoglobin: '12.9', hemoglobinUnit: 'g/dL' }, 12.9, 'Mild'],
  ],

  // Cardiology
  'has-bled': [
    [{ hypertension: true, elderly: true, drugs: true }, 3, 'High'],
    [{ elderly: true }, 1, 'Low'],
  ],
  'heart-score': [
    [{ history: '1', ecg: '1', age: '2', riskFactors: '1', troponin: '0' }, 5, 'Moderate'],
    [{ history: '0', ecg: '0', age: '2', riskFactors: '1', troponin: '0' }, 3, 'Low'],
    [{ history: '2', ecg: '2', age: '1', riskFactors: '1', troponin: '1' }, 7, 'High'],
  ],
  'timi-nstemi': [
    [{ age: true, aspirin: true, markers: true }, 3, '13%'],
    [{ age: true, riskFactors: true, stenosis: true, aspirin: true, angina: true, st: true, markers: true }, 7, '41%'],
  ],
  'lv-mass': [
    [{ sex: 'male', ivs: '12', ivsUnit: 'mm', lvid: '50', lvidUnit: 'mm', pw: '12', pwUnit: 'mm', height: '170', weight: '70' }, 128.6, 'Concentric hypertrophy'],
    // The same heart in centimetres. RWT = 2 × 0.8 ÷ 4.6 = 0.35.
    [{ sex: 'female', ivs: '0.8', ivsUnit: 'cm', lvid: '4.6', lvidUnit: 'cm', pw: '0.8', pwUnit: 'cm', height: '160', weight: '60' }, 72.2, 'Normal geometry'],
  ],
  'ecg-lvh': [
    [{ sex: 'male', sv1: '15', rv56: '22', ravl: '10', sv3: '12' }, 37, 'LVH by Sokolow-Lyon voltage'],
    [{ sex: 'female', sv1: '15', rv56: '20', ravl: '10', sv3: '12' }, 35, 'Sokolow-Lyon and Cornell'],
    [{ sex: 'male', sv1: '10', rv56: '20', ravl: '14', sv3: '14' }, 30, 'not met'],
  ],
  'bp-grade': [
    [{ systolic: '145', diastolic: '85' }, 1, 'Grade 1'],
    [{ systolic: '129', diastolic: '84' }, 0, 'Normal'],
    [{ systolic: '130', diastolic: '80' }, 0, 'High-normal'],
    [{ systolic: '135', diastolic: '100' }, 2, 'Grade 2'],
    [{ systolic: '150', diastolic: '110' }, 2, 'very high'],
  ],

  // Respiratory
  'wells-pe': [
    [{ dvtSigns: true, heartRate: true }, 4.5, 'PE likely'],
    [{ alternative: true, cancer: true }, 4, 'PE unlikely'],
  ],
  perc: [
    [{ surgery: true }, 1, 'cannot rule out'],
    [{}, 0, 'PERC negative'],
  ],
  crb65: [
    [{ confusion: true, age: true }, 2, 'Intermediate'],
    [{ confusion: true, age: true, respiratoryRate: true }, 3, 'High'],
  ],
  'peak-flow': [
    [{ sex: 'male', age: '40', height: '175', actual: '318' }, 636, '50% of predicted: acute severe'],
    [{ sex: 'female', age: '30', height: '160' }, 484, 'Predicted 484'],
  ],
  'oxygen-cylinder': [
    [{ size: '680', pressure: '137', pressureUnit: 'bar', full: '137', fullUnit: 'bar', flow: '10' }, 68, '1 h 8 min'],
    [{ size: '6800', pressure: '1000', pressureUnit: 'psi', full: '2000', fullUnit: 'psi', flow: '5' }, 680, '11 h 20 min'],
  ],
  'pf-ratio': [
    [{ pao2: '80', pao2Unit: 'mmHg', fio2: '40' }, 200, 'Moderate'],
    [{ pao2: '10', pao2Unit: 'kPa', fio2: '50' }, 150, 'Moderate'],
    [{ pao2: '50', pao2Unit: 'mmHg', fio2: '50' }, 100, 'Severe'],
    [{ pao2: '95', pao2Unit: 'mmHg', fio2: '21' }, 452, 'Above 300'],
  ],
  'pack-years': [
    [{ cigarettes: '10', years: '30' }, 15, 'Significant'],
    [{ cigarettes: '20', years: '20' }, 20, 'Heavy'],
  ],
  'stop-bang': [
    [{ snoring: true, tired: true, pressure: true, male: true }, 4, 'Intermediate'],
    [{ snoring: true, tired: true, pressure: true, male: true, age: true }, 5, 'High'],
  ],

  // Hepatology
  saag: [
    [{ serum: '3', serumUnit: 'g/dL', ascites: '1.5', ascitesUnit: 'g/dL' }, 1.5, 'High gradient'],
    [{ serum: '30', serumUnit: 'g/L', ascites: '19', ascitesUnit: 'g/L' }, 1.1, 'High gradient'],
    [{ serum: '3', serumUnit: 'g/dL', ascites: '2', ascitesUnit: 'g/dL' }, 1, 'Low gradient'],
  ],
  apri: [
    [{ ast: '80', limit: '40', platelets: '100' }, 2, 'Cirrhosis likely'],
    [{ ast: '40', limit: '40', platelets: '200' }, 0.5, 'less likely'],
    [{ ast: '60', limit: '40', platelets: '200' }, 0.75, 'Significant fibrosis likely'],
  ],
  'fib-4': [
    [{ age: '50', ast: '40', alt: '25', platelets: '200' }, 2, 'Indeterminate'],
    [{ age: '60', ast: '100', alt: '64', platelets: '100' }, 7.5, 'likely'],
    [{ age: '40', ast: '25', alt: '25', platelets: '250' }, 0.8, 'unlikely'],
  ],
  gpr: [
    [{ ggt: '100', limit: '50', platelets: '200' }, 1, 'Cirrhosis likely'],
    [{ ggt: '50', limit: '50', platelets: '200' }, 0.5, 'Significant fibrosis likely'],
    [{ ggt: '30', limit: '50', platelets: '250' }, 0.24, 'less likely'],
  ],
  maddrey: [
    [{ pt: '20', control: '12', bilirubin: '10', bilirubinUnit: 'mg/dL' }, 46.8, 'Severe'],
    [{ pt: '14', control: '12', bilirubin: '171', bilirubinUnit: 'umol/L' }, 19.2, 'Not severe'],
  ],
  acetylcysteine: [
    [{ weight: '60' }, 18000, '300 mg/kg'],
    [{ weight: '120' }, 33000, 'capped at 110 kg'],
  ],

  // Nephrology
  'ckd-stage': [
    [{ egfr: '50', acr: '100', acrUnit: 'mg/g' }, 3, 'G3a A2: high risk'],
    [{ egfr: '95', acr: '3', acrUnit: 'mg/mmol' }, 1, 'G1 A2: moderately increased'],
    [{ egfr: '59', acr: '29', acrUnit: 'mg/g' }, 3, 'G3a A1: moderately increased'],
    [{ egfr: '35', acr: '31', acrUnit: 'mg/mmol' }, 3, 'G3b A3: very high'],
    [{ egfr: '60', acr: '2', acrUnit: 'mg/mmol' }, 2, 'G2 A1: low risk'],
    [{ egfr: '14', acr: '10', acrUnit: 'mg/g' }, 5, 'G5 A1: very high'],
  ],
  'kdigo-aki': [
    [{ ...AKI, current: '2.1' }, 2, 'stage 2'],
    [{ ...AKI, current: '1.4' }, 0, 'not met'],
    [{ ...AKI, current: '1.5' }, 1, 'stage 1'],
    [{ ...AKI, current: '3' }, 3, 'stage 3'],
    [{ ...AKI, baseline: '80', baselineUnit: 'umol/L', current: '106.5', currentUnit: 'umol/L', within48h: true }, 1, 'stage 1'],
    [{ ...AKI, baseline: '80', baselineUnit: 'umol/L', current: '106', currentUnit: 'umol/L', within48h: true }, 0, 'not met'],
    [{ ...AKI, baseline: '2.5', current: '4' }, 3, 'stage 3'],
    [{ ...AKI, urine: '2' }, 2, 'stage 2'],
    [{ ...AKI, dialysis: true }, 3, 'stage 3'],
  ],
  'kt-v': [
    [{ pre: '30', preUnit: 'mmol/L', post: '9', postUnit: 'mmol/L', hours: '4', ultrafiltration: '2', weight: '60' }, 1.42, 'Meets the target'],
  ],

  // Metabolism
  'corrected-sodium': [
    [{ sodium: '130', glucose: '600', glucoseUnit: 'mg/dL' }, 138, 'Normal once corrected'],
    [{ sodium: '135', glucose: '90', glucoseUnit: 'mg/dL' }, 135],
  ],
  'sodium-change': [
    [{ patient: 'man', weight: '70', sodium: '110', fluid: '513' }, 9.4, 'raises'],
    [{ patient: 'woman', weight: '60', sodium: '160', fluid: '0' }, -5.2, 'lowers'],
  ],
  'free-water-deficit': [
    [{ patient: 'man', weight: '70', sodium: '154' }, 4.2, '4.2 litres'],
    [{ patient: 'olderWoman', weight: '60', sodium: '168' }, 5.4],
  ],
  // ADA: HbA1c of 7% is 154 mg/dL (8.6 mmol/L in its table, 8.5 by the rounded equation).
  'estimated-average-glucose': [
    [{ hba1c: '7' }, 154, 'diabetes range'],
    [{ hba1c: '6' }, 126, 'prediabetes'],
  ],
  findrisc: [
    [{ age: '3', bmi: '1', waist: '3', activity: '2', vegetables: '1', treatment: true, family: '3' }, 15, '1 in 3'],
    [{ age: '4', bmi: '3', waist: '4', activity: '2', vegetables: '1', treatment: true, glucose: true, family: '5' }, 26, '1 in 2'],
  ],
  winters: [
    [{ bicarbonate: '10', paco2: '30', paco2Unit: 'mmHg' }, 23, 'too high'],
    [{ bicarbonate: '10', paco2: '25', paco2Unit: 'mmHg' }, 23, 'as expected'],
    [{ bicarbonate: '12', paco2: '20', paco2Unit: 'mmHg' }, 26, 'too low'],
    [{ bicarbonate: '12' }, 26, '24 to 28 mmHg'],
  ],

  // General
  'waist-ratio': [
    [{ sex: 'male', waist: '95', hip: '100', height: '170' }, 0.95, 'Central obesity'],
    [{ sex: 'female', waist: '70', hip: '100', height: '165' }, 0.7, 'No central obesity'],
  ],

  // Surgery
  parkland: [
    [{ weight: '70', tbsa: '20', hours: '0' }, 5600, '350 mL an hour'],
    [{ weight: '70', tbsa: '20', hours: '2' }, 5600, '467 mL an hour'],
    [{ weight: '70', tbsa: '20', hours: '10' }, 5600, '175 mL an hour'],
  ],
  'revised-baux': [
    [{ age: '40', tbsa: '30', inhalation: true }, 87, 'Moderate'],
    [{ age: '80', tbsa: '60' }, 140, 'unlikely'],
  ],
  rcri: [
    [{ surgery: true, insulin: true }, 2, '10%'],
    [{}, 0, '3.9%'],
  ],
  'kampala-trauma': [
    [{ age: '2', systolic: '3', respiratoryRate: '2', neurological: '3', injuries: '2' }, 12, 'Moderate'],
    [{ age: '2', systolic: '4', respiratoryRate: '3', neurological: '4', injuries: '3' }, 16, 'Mild'],
    [{ age: '1', systolic: '2', respiratoryRate: '2', neurological: '3', injuries: '2' }, 10, 'Severe'],
  ],
  mannheim: [
    [{ age: true, organFailure: true, duration: true, origin: true, diffuse: true, exudate: '6' }, 32, 'High'],
    [{ duration: true, origin: true, diffuse: true, exudate: '6' }, 20, 'Lower'],
    [{ female: true, duration: true, diffuse: true, exudate: '6' }, 21, 'Moderate'],
    [{ age: true, female: true, organFailure: true, cancer: true, duration: true, origin: true, diffuse: true, exudate: '12' }, 47, 'High'],
  ],
  ipss: [
    [all(IPSS, '2'), 14, 'Moderate'],
    [all(IPSS, '1'), 7, 'Mild'],
    [all(IPSS, '5'), 35, 'Severe'],
  ],
  sinbad: [
    [{ neuropathy: true, infection: true, depth: true }, 3, 'Severe'],
    [{ neuropathy: true, area: true }, 2, 'Less severe'],
  ],
  'local-anaesthetic': [
    [{ agent: 'lidocaine', strength: '1', weight: '60' }, 18, '180 mg'],
    [{ agent: 'lidocaineAdrenaline', strength: '1', weight: '80' }, 50, '500 mg'],
    [{ agent: 'bupivacaine', strength: '0.5', weight: '50' }, 20, '100 mg'],
  ],

  // Critical care
  news2: [
    [{ ...NEWS, respiratoryRate: '22', spo2: '93', systolic: '95', pulse: '115', temperature: '38.5' }, 9, 'High risk'],
    [NEWS, 0, 'Low risk'],
    [{ ...NEWS, respiratoryRate: '8' }, 3, 'one reading scores 3'],
    [{ ...NEWS, scale: '2', spo2: '90', air: 'oxygen' }, 2, 'Low risk'],
    [{ ...NEWS, scale: '2', spo2: '97', air: 'oxygen' }, 5, 'Medium'],
    [{ ...NEWS, scale: '2', spo2: '97' }, 0, 'Low risk'],
    [{ ...NEWS, consciousness: 'cvpu', temperature: '35' }, 6, 'Medium'],
  ],
  'allowable-blood-loss': [
    [{ weight: '70', volume: '75', start: '45', lowest: '30' }, 2100, '40% of blood volume'],
  ],

  // Neurology
  siriraj: [
    [{ consciousness: '1', vomiting: true, headache: true, diastolic: '110' }, 5.5, 'Haemorrhage'],
    [{ consciousness: '0', diastolic: '90', atheroma: true }, -6, 'Infarct'],
    [{ consciousness: '0', diastolic: '130' }, 1, 'Uncertain'],
  ],
  abcd2: [
    [{ age: true, pressure: true, features: '2', duration: '1' }, 5, 'Moderate'],
    [{ age: true, pressure: true, features: '2', duration: '2', diabetes: true }, 7, 'High'],
  ],
  'ich-score': [
    [{ gcs: '1', volume: true, ventricle: true }, 3, '72%'],
    [{ gcs: '2', volume: true, ventricle: true, infratentorial: true, age: true }, 6, 'No survivors'],
  ],
  nihss: [
    [{ ...all(NIHSS, '0'), gaze: '1', visual: '2', facial: '2', leftArm: '4', leftLeg: '3', sensory: '1', neglect: '2' }, 15, 'Moderate stroke'],
    [{ ...all(NIHSS, '2'), leftArm: '4', rightArm: '4', leftLeg: '4', rightLeg: '4', loc: '3', visual: '3', facial: '3', language: '3' }, 42, 'Severe'],
  ],

  // Gastroenterology
  bisap: [
    [{ urea: true, sirs: true, effusion: true }, 3, 'High risk'],
    [{ sirs: true, age: true }, 2, 'Lower risk'],
  ],

  // Pharmacology
  'steroid-conversion': [
    [{ from: 'dexamethasone', dose: '6', to: 'prednisolone' }, 40, '40 mg of prednisolone'],
    [{ from: 'prednisolone', dose: '40', to: 'hydrocortisone' }, 160],
    [{ from: 'hydrocortisone', dose: '100', to: 'dexamethasone' }, 3.75],
    [{ from: 'cortisone', dose: '25', to: 'betamethasone' }, 0.6],
  ],
  'weight-based-dose': [
    [{ weight: '12', perKg: '15', strength: '120', perVolume: '5', times: '4' }, 180, '180 mg = 7.5 mL'],
    [{ weight: '80', perKg: '15', maximum: '1000', perVolume: '5', times: '4' }, 1000, '1000 mg per dose'],
  ],
  dilution: [
    [{ stock: '50', stockUnit: '%', wanted: '10', wantedUnit: '%', volume: '100' }, 20, '80 mL of diluent'],
    // 1 mg/mL adrenaline to 100 µg/mL (1 in 10,000).
    [{ stock: '1', stockUnit: 'mg/mL', wanted: '100', wantedUnit: 'ug/mL', volume: '10' }, 1, '9 mL of diluent'],
  ],
};
