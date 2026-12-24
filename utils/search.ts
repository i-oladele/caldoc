import type { Category } from '@/calculators/types';
import { type Calculation, CALCULATIONS, categoryName } from '@/data/calculations';

/** Specialties that have calculators, in alphabetical order of their names. */
export const SPECIALTIES: Category[] = [...new Set(CALCULATIONS.map(calc => calc.category))].sort((a, b) =>
  categoryName(a).localeCompare(categoryName(b)),
);

/** Commonly used calculators, offered on the home screen before anything is searched. */
export const POPULAR = ['cha2ds2-vasc', 'egfr', 'curb65', 'gcs', 'meld', 'bmi', 'qtc', 'wells-dvt'];

/** Everyday words for each specialty, so "kidney" finds the nephrology calculators. */
const SPECIALTY_WORDS: Record<Category, string[]> = {
  cardiology: ['heart', 'cardiac', 'cardiovascular'],
  'critical-care': ['icu', 'itu', 'intensive care', 'critical'],
  gastroenterology: ['gi', 'gut', 'bowel'],
  general: ['body', 'weight', 'height'],
  hematology: ['hematology', 'blood'],
  hepatology: ['liver', 'cirrhosis'],
  infectious: ['infection', 'infections', 'tropical', 'fever'],
  metabolism: ['electrolytes', 'biochemistry', 'endocrine'],
  nephrology: ['kidney', 'renal'],
  neurology: ['brain', 'neuro'],
  obstetrics: ['pregnancy', 'pregnant', 'antenatal', 'obs'],
  pediatrics: ['children', 'child', 'paediatric', 'pediatric', 'neonate', 'newborn', 'baby', 'infant'],
  pharmacology: ['drug', 'drugs', 'dose', 'dosing', 'medication', 'medicine'],
  psychiatry: ['psychiatry', 'psychiatric', 'psychology', 'mood'],
  respiratory: ['lung', 'lungs', 'breathing', 'chest'],
  surgery: ['surgical', 'abdomen', 'abdominal'],
};

/** Terms people search for that are not in a calculator's name or description. */
const KEYWORDS: Record<string, string[]> = {
  abi: ['pad', 'peripheral arterial disease', 'claudication'],
  'cha2ds2-vasc': ['af', 'atrial fibrillation', 'stroke', 'anticoagulation', 'chads'],
  cha2ds2: ['af', 'atrial fibrillation', 'stroke'],
  framingham: ['cvd risk', 'cardiovascular risk', 'statin'],
  reynolds: ['cvd risk', 'cardiovascular risk', 'crp'],
  friedewald: ['ldl', 'cholesterol', 'lipids'],
  map: ['blood pressure', 'bp'],
  qtc: ['qt', 'ecg', 'bazett'],
  sofa: ['sepsis', 'organ failure', 'icu'],
  'shock-index': ['shock', 'haemorrhage', 'hemorrhage'],
  'lactate-clearance': ['lactate', 'sepsis'],
  'estimated-blood-loss': ['ebl', 'blood loss', 'haematocrit'],
  'estimated-blood-volume': ['ebv', 'nadler'],
  'glasgow-blatchford': ['gbs', 'upper gi bleed', 'bleed', 'haematemesis', 'melaena', 'melena'],
  bmi: ['body mass', 'obesity'],
  bsa: ['body surface area', 'mosteller'],
  ibw: ['ideal body weight', 'devine'],
  'wells-dvt': ['dvt', 'deep vein thrombosis', 'clot', 'vte'],
  'child-pugh': ['cirrhosis', 'liver function'],
  meld: ['transplant', 'cirrhosis', 'meld-na'],
  'anion-gap': ['acidosis', 'ag'],
  'corrected-anion-gap': ['acidosis', 'albumin'],
  'corrected-calcium': ['calcium', 'albumin', 'hypocalcaemia', 'hypercalcaemia'],
  'serum-osmolality': ['osmolar', 'osmolarity'],
  'transferrin-saturation': ['tsat', 'iron'],
  'creatinine-clearance': ['crcl', 'cockcroft', 'gault', 'kidney function'],
  egfr: ['gfr', 'ckd', 'ckd-epi', 'kidney function'],
  fen: ['fena', 'aki', 'sodium excretion'],
  trp: ['phosphate', 'tubular reabsorption'],
  gcs: ['coma', 'consciousness', 'head injury'],
  'gestational-age': ['edd', 'due date', 'lmp', 'pregnancy'],
  apgar: ['newborn', 'neonate'],
  'bmi-percentile': ['child bmi', 'centile', 'obesity'],
  'child-dose': ["young's rule", 'paediatric dose', 'pediatric dose'],
  'pediatric-gcs': ['child coma', 'paediatric coma'],
  'gravity-infusion': ['drip', 'drops', 'giving set', 'gtt'],
  'infusion-rate': ['pump', 'vasopressor', 'noradrenaline', 'norepinephrine', 'inotrope', 'mcg/kg/min'],
  naranjo: ['adr', 'adverse drug reaction', 'side effect'],
  ahi: ['sleep apnoea', 'sleep apnea', 'osa'],
  'alveolar-gas': ['a-a gradient', 'aa gradient', 'pao2'],
  'blood-oxygen': ['cao2', 'oxygen content'],
  curb65: ['pneumonia', 'cap', 'curb'],
  'oxygenation-index': ['ards', 'oi'],
  'tidal-volume': ['ventilator', 'ards', 'pbw', 'predicted body weight'],
  alvarado: ['appendicitis', 'appendix'],
  'malaria-parasite-density': ['parasitaemia', 'parasite count', 'mp', 'blood film', 'thick film'],
  'severe-malaria': ['cerebral malaria', 'falciparum', 'complicated malaria'],
  'artesunate-dose': ['injection', 'cerebral malaria', 'falciparum'],
  'quinine-dose': ['cerebral malaria', 'falciparum'],
  'artemether-lumefantrine': ['malaria', 'coartem', 'lonart', 'act', 'al'],
  'artesunate-amodiaquine': ['malaria', 'camosunate', 'act', 'asaq'],
  'dihydroartemisinin-piperaquine': ['malaria', 'p-alaxin', 'act', 'dhp', 'dha'],
  qsofa: ['sepsis', 'septic'],
  sirs: ['sepsis', 'septic', 'inflammatory'],
  centor: ['sore throat', 'tonsillitis', 'pharyngitis', 'strep'],
  'tb-symptom-screen': ['tuberculosis', 'hiv', 'cough'],
  'duke-criteria': ['endocarditis'],
  'jones-criteria': ['rheumatic fever', 'rheumatic heart disease', 'arf', 'rhd'],
  'dakar-tetanus': ['lockjaw', 'spasms'],
  'who-rehydration': ['ors', 'diarrhoea', 'diarrhea', 'cholera', 'dehydration', 'gastroenteritis'],
  'phq-9': ['suicide', 'low mood'],
  'gad-7': ['worry', 'panic'],
  'audit-c': ['drinking', 'alcoholism'],
  'weight-by-age': ['apls', 'child weight'],
  'maintenance-fluids': ['4-2-1', 'iv fluids', 'drip', 'dextrose saline'],
  muac: ['malnutrition', 'kwashiorkor', 'marasmus', 'sam', 'wasting'],
  'therapeutic-feeds': ['malnutrition', 'kwashiorkor', 'marasmus', 'sam', 'f75', 'f100', 'rutf'],
  resomal: ['malnutrition', 'kwashiorkor', 'marasmus', 'sam', 'dehydration', 'diarrhoea'],
  'pediatric-transfusion': ['blood', 'packed cells', 'anaemia', 'anemia', 'pcv'],
  'silverman-andersen': ['rds', 'respiratory distress syndrome', 'preterm', 'premature'],
  downes: ['rds', 'respiratory distress syndrome'],
  'new-ballard': ['gestational age', 'preterm', 'premature', 'prematurity'],
  'thompson-hie': ['birth asphyxia', 'encephalopathy', 'cooling'],
  'exchange-transfusion': ['jaundice', 'ebt', 'kernicterus', 'hyperbilirubinaemia', 'bilirubin'],
  'glucose-infusion-rate': ['gir', 'dextrose', 'hypoglycaemia', 'hypoglycemia'],
  blantyre: ['bcs', 'cerebral malaria', 'child coma'],
  'bedside-schwartz': ['gfr', 'kidney', 'renal', 'nephrology', 'ckd'],
  'ett-size': ['endotracheal', 'intubation', 'airway', 'ett'],
  'childhood-pneumonia': ['imci', 'fast breathing', 'ari', 'respiratory rate'],
  bishop: ['induction', 'cervix', 'labour', 'labor'],
  johnson: ['efw', 'sfh', 'fundal height', 'birth weight', 'macrosomia'],
  dare: ['efw', 'sfh', 'fundal height', 'birth weight', 'macrosomia'],
  hadlock: ['efw', 'ultrasound', 'scan', 'birth weight', 'macrosomia'],
  'obstetric-shock-index': ['pph', 'postpartum haemorrhage', 'postpartum hemorrhage', 'bleeding'],
  'amniotic-fluid-index': ['afi', 'liquor', 'oligohydramnios', 'polyhydramnios'],
  'biophysical-profile': ['bpp', 'nst', 'ctg'],
  robson: ['caesarean', 'cesarean', 'cs', 'ten group'],
  'flamm-vbac': ['caesarean', 'cesarean', 'trial of labour', 'tolac'],
  minipiers: ['preeclampsia', 'eclampsia', 'hypertension', 'pih'],
  'gestational-diabetes': ['gdm', 'glucose tolerance'],
  'preeclampsia-aspirin': ['preeclampsia', 'eclampsia', 'pih'],
  'red-cell-indices': ['anaemia', 'anemia', 'pcv', 'microcytic', 'macrocytic'],
  'neutrophil-count': ['anc', 'neutropenia', 'febrile neutropenia', 'sepsis'],
  'reticulocyte-index': ['rpi', 'retic', 'anaemia', 'anemia', 'haemolysis'],
  mentzer: ['thalassemia', 'iron deficiency', 'anemia'],
  'iron-deficit': ['anaemia', 'anemia', 'iron sucrose', 'ferric carboxymaltose', 'iron dextran'],
  'genotype-inheritance': ['sickle cell', 'aa', 'as', 'ss', 'ac', 'sc', 'marriage', 'electrophoresis', 'hemoglobin'],
  hydroxyurea: ['sickle cell', 'hydroxycarbamide', 'scd'],
  'anaemia-severity': ['anemia', 'pcv', 'low blood'],
  'has-bled': ['atrial fibrillation', 'af', 'warfarin', 'anticoagulation', 'bleeding'],
  'heart-score': ['acs', 'mi', 'heart attack', 'troponin', 'angina'],
  'timi-nstemi': ['acs', 'mi', 'heart attack', 'myocardial infarction', 'angina'],
  'lv-mass': ['lvh', 'echo', 'hypertrophy', 'hypertension', 'lvmi'],
  'ecg-lvh': ['hypertrophy', 'hypertension', 'left ventricular hypertrophy'],
  'bp-grade': ['hypertension', 'high blood pressure', 'htn', 'hypertensive emergency'],
  'wells-pe': ['pulmonary embolism', 'clot', 'vte'],
  perc: ['pulmonary embolism', 'clot', 'vte'],
  crb65: ['cap', 'curb'],
  'peak-flow': ['asthma', 'pef', 'pefr'],
  'oxygen-cylinder': ['o2', 'tank', 'transfer'],
  'pf-ratio': ['hypoxia', 'hypoxaemia', 'pao2', 'fio2'],
  'pack-years': ['smoking', 'tobacco', 'copd'],
  'stop-bang': ['osa', 'sleep apnea', 'snoring'],
  saag: ['portal hypertension', 'albumin gradient', 'abdominal tb'],
  apri: ['hepatitis', 'hbv', 'cirrhosis'],
  'fib-4': ['hepatitis', 'cirrhosis', 'fatty liver', 'nafld'],
  gpr: ['hbv', 'cirrhosis', 'ggt'],
  maddrey: ['alcohol', 'prednisolone', 'df'],
  acetylcysteine: ['nac', 'acetaminophen', 'poisoning', 'n-acetylcysteine'],
  'ckd-stage': ['chronic kidney disease', 'albuminuria', 'proteinuria', 'acr'],
  'kdigo-aki': ['acute kidney injury', 'renal failure', 'oliguria'],
  'kt-v': ['haemodialysis', 'hemodialysis', 'urea reduction ratio'],
  'corrected-sodium': ['dka', 'hhs', 'hyponatraemia', 'hyponatremia'],
  'sodium-change': ['hyponatraemia', 'hyponatremia', 'hypernatraemia', 'hypertonic saline'],
  'free-water-deficit': ['hypernatraemia', 'hypernatremia', 'dehydration'],
  'estimated-average-glucose': ['a1c', 'diabetes', 'eag'],
  findrisc: ['prediabetes'],
  winters: ['acidosis', 'compensation', 'abg', 'blood gas', 'winter'],
  'waist-ratio': ['obesity', 'whr', 'whtr', 'belly'],
  parkland: ['resuscitation', 'burn'],
  'revised-baux': ['mortality', 'burn'],
  rcri: ['preoperative', 'non-cardiac surgery', 'fitness for surgery'],
  'kampala-trauma': ['injury', 'accident', 'kts', 'rta'],
  mannheim: ['mpi', 'typhoid perforation', 'perforated ulcer', 'peritonitis'],
  ipss: ['bph', 'luts', 'aua', 'urology', 'prostate'],
  sinbad: ['foot ulcer', 'diabetes', 'dfu', 'gangrene'],
  'local-anaesthetic': ['lidocaine', 'lignocaine', 'xylocaine', 'bupivacaine', 'marcaine', 'anesthetic', 'anaesthesia'],
  news2: ['sepsis', 'deterioration', 'vital signs', 'observations'],
  'allowable-blood-loss': ['abl', 'transfusion', 'haematocrit', 'pcv'],
  siriraj: ['cva', 'haemorrhagic', 'ischaemic', 'infarct'],
  abcd2: ['transient ischaemic attack', 'mini-stroke', 'stroke'],
  'ich-score': ['haemorrhagic stroke', 'brain bleed', 'intracranial'],
  nihss: ['cva', 'thrombolysis'],
  'weight-based-dose': ['mg/kg', 'syrup', 'paracetamol', 'paediatric dose', 'pediatric dose'],
  dilution: ['c1v1', 'concentration', 'dextrose', 'reconstitution'],
};

/** Lower case, with subscript digits as plain digits (CHA₂DS₂ -> cha2ds2). */
const normalise = (text: string) =>
  text.toLowerCase().replace(/[₀-₉]/g, digit => String.fromCharCode(digit.charCodeAt(0) - 0x2080 + 48));

/** How well one search word matches a calculator; 0 for no match. */
function wordScore(word: string, calc: Calculation): number {
  if (calc.id === word) return 110;
  const name = normalise(calc.name);
  if (name.startsWith(word)) return 100;
  if (name.split(/[\s()\-/,]+/).some(part => part.startsWith(word))) return 80;
  if (name.includes(word)) return 60;
  if ((KEYWORDS[calc.id] ?? []).some(keyword => keyword.startsWith(word) || (word.length > 3 && keyword.includes(word)))) {
    return 50;
  }
  const specialty = [calc.category, normalise(categoryName(calc.category)), ...SPECIALTY_WORDS[calc.category]];
  if (specialty.some(term => term.startsWith(word))) return 30;
  if (normalise(calc.description).includes(word)) return 20;
  return 0;
}

/**
 * Calculators matching every word of the query, best matches first (the calculator's own short
 * name such as "egfr", names that start with the query, then other name matches, keywords, specialty and description). An empty query returns
 * all of them by name.
 */
export function searchCalculations(calculations: readonly Calculation[], query: string): Calculation[] {
  const words = normalise(query).split(/\s+/).filter(Boolean);
  const byName = (a: Calculation, b: Calculation) => a.name.localeCompare(b.name);
  if (words.length === 0) return [...calculations].sort(byName);

  const scored: { calc: Calculation; score: number }[] = [];
  for (const calc of calculations) {
    let score = 0;
    for (const word of words) {
      const s = wordScore(word, calc);
      if (s === 0) {
        score = 0;
        break;
      }
      score += s;
    }
    if (score > 0) scored.push({ calc, score });
  }
  return scored.sort((a, b) => b.score - a.score || byName(a.calc, b.calc)).map(entry => entry.calc);
}
