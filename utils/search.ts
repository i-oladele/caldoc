import type { Category } from '@/calculators/types';
import { type Calculation, CALCULATIONS, categoryName } from '@/data/calculations';

/** Specialties that have calculators, in alphabetical order of their names. */
export const SPECIALTIES: Category[] = [...new Set(CALCULATIONS.map(calc => calc.category))].sort((a, b) =>
  categoryName(a).localeCompare(categoryName(b)),
);

/** Commonly used calculators, offered on the home screen before anything is searched. */
export const POPULAR = ['gcs', 'egfr', 'bmi', 'gestational-age', 'cha2ds2-vasc', 'curb65', 'qtc', 'wells-dvt'];

/** Calculators for conditions seen often in Nigeria, also offered on the home screen. */
export const FOR_NIGERIA = [
  'artesunate-dose',
  'artemether-lumefantrine',
  'severe-malaria',
  'genotype-inheritance',
  'weight-based-dose',
  'weight-by-age',
  'who-rehydration',
  'muac',
];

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
  'cha2ds2-vasc': ['chadsvasc', 'chads vasc', 'af', 'atrial fibrillation', 'stroke', 'anticoagulation', 'chads'],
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
  'glucose-infusion-rate': ['low blood sugar', 'gir', 'dextrose', 'hypoglycaemia', 'hypoglycemia'],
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
  'gestational-diabetes': ['blood sugar', 'gdm', 'glucose tolerance'],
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
  'bp-grade': ['bp', 'hypertension', 'high blood pressure', 'htn', 'hypertensive emergency'],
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
  'corrected-sodium': ['low sodium', 'dka', 'hhs', 'hyponatraemia', 'hyponatremia'],
  'sodium-change': ['low sodium', 'high sodium', 'hyponatraemia', 'hyponatremia', 'hypernatraemia', 'hypertonic saline'],
  'free-water-deficit': ['high sodium', 'hypernatraemia', 'hypernatremia', 'dehydration'],
  'estimated-average-glucose': ['blood sugar', 'hba1c', 'a1c', 'diabetes', 'eag'],
  findrisc: ['blood sugar', 'diabetes risk', 'prediabetes'],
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
  'rabies-immunoglobulin': ['dog bite', 'animal bite', 'rig', 'hrig', 'erig', 'post-exposure'],
  bisap: ['pancreas', 'pancreatitis'],
  'steroid-conversion': ['corticosteroid', 'prednisolone', 'hydrocortisone', 'dexamethasone', 'methylprednisolone', 'glucocorticoid'],
  dilution: ['c1v1', 'concentration', 'dextrose', 'reconstitution'],
};

/**
 * Lower case, with subscript digits as plain digits (CHA₂DS₂ -> cha2ds2) and British spellings as
 * American ones (haemoglobin -> hemoglobin), so either finds the other.
 */
const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[₀-₉]/g, digit => String.fromCharCode(digit.charCodeAt(0) - 0x2080 + 48))
    .replace(/[ao]e/g, 'e');

/** Letters and digits only, so "phq9", "phq 9" and "PHQ-9" are the same. */
const compact = (text: string) => text.replace(/[^a-z0-9]/g, '');

interface Entry {
  calc: Calculation;
  id: string;
  name: string;
  nameParts: string[];
  compactName: string;
  keywords: string[];
  specialty: string[];
  description: string;
}

/** What each calculator can be found by, worked out once. */
const entries = new Map<Calculation, Entry>();
function entryFor(calc: Calculation): Entry {
  let entry = entries.get(calc);
  if (!entry) {
    const name = normalise(calc.name);
    entry = {
      calc,
      id: compact(normalise(calc.id)),
      name,
      nameParts: name.split(/[\s()\-/,]+/).filter(Boolean),
      compactName: compact(name),
      keywords: (KEYWORDS[calc.id] ?? []).map(normalise),
      specialty: [calc.category, categoryName(calc.category), ...SPECIALTY_WORDS[calc.category]].map(normalise),
      description: normalise(calc.description),
    };
    entries.set(calc, entry);
  }
  return entry;
}

/** How well one search word matches a calculator; 0 for no match. */
function wordScore(word: string, entry: Entry): number {
  const joined = compact(word);
  if (joined && entry.id === joined) return 110;
  if (entry.name.startsWith(word)) return 100;
  if (entry.nameParts.some(part => part.startsWith(word))) return 80;
  if (entry.name.includes(word)) return 60;
  if (joined.length > 2 && (entry.id.startsWith(joined) || entry.compactName.startsWith(joined))) return 60;
  if (entry.keywords.some(keyword => keyword.startsWith(word) || (word.length > 3 && keyword.includes(word)))) return 50;
  if (entry.specialty.some(term => term.startsWith(word))) return 30;
  if (entry.description.includes(word)) return 20;
  return 0;
}

/** Whether two words differ by at most `limit` typing mistakes: a letter wrong, missing, extra or swapped. */
function isTypo(a: string, b: string, limit: number): boolean {
  if (Math.abs(a.length - b.length) > limit) return false;
  let before: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = previous;
    previous = row;
  }
  return previous[b.length] <= limit;
}

/** As wordScore, but also accepting a misspelt name, keyword or specialty. Short words are too easily mistaken. */
function closeScore(word: string, entry: Entry): number {
  const exact = wordScore(word, entry);
  if (exact > 0 || word.length < 4) return exact;
  const limit = word.length < 8 ? 1 : 2;
  const matches = (term: string) => isTypo(word, term, limit);
  if (matches(entry.id)) return 20;
  if (entry.nameParts.some(matches)) return 15;
  if (entry.keywords.some(keyword => keyword.split(' ').some(matches))) return 10;
  return entry.specialty.some(matches) ? 5 : 0;
}

type Score = (word: string, entry: Entry) => number;

/** Calculators for which every word scores, best first. */
function rank(calculations: readonly Calculation[], words: string[], score: Score): Calculation[] {
  const scored: { calc: Calculation; score: number }[] = [];
  for (const calc of calculations) {
    const entry = entryFor(calc);
    const scores = words.map(word => score(word, entry));
    if (scores.every(value => value > 0)) scored.push({ calc, score: scores.reduce((sum, value) => sum + value, 0) });
  }
  return scored.sort((a, b) => b.score - a.score || byName(a.calc, b.calc)).map(({ calc }) => calc);
}

const byName = (a: Calculation, b: Calculation) => a.name.localeCompare(b.name);

/** The query as separate words, and as one ("cha2ds2 vasc" is one name). */
const readQuery = (query: string) => {
  const words = normalise(query).split(/\s+/).filter(word => compact(word) !== '');
  return { words, joined: compact(words.join('')) };
};

/**
 * Calculators matching every word of the query, best matches first: the calculator's own short
 * name such as "egfr", names that start with the query, then keywords, other name matches,
 * specialty and description. An empty query returns all of them by name.
 */
export function searchCalculations(calculations: readonly Calculation[], query: string): Calculation[] {
  if (query.trim() === '') return [...calculations].sort(byName);
  const { words, joined } = readQuery(query);
  if (words.length === 0) return [];
  const phrase = words.join(' ');
  const results = rank(calculations, words, (word, entry) => {
    const score = wordScore(word, entry);
    // The whole query as a keyword ("bp", "kidney function") beats names that merely start the same way.
    return score > 0 && score < 85 && entry.keywords.includes(phrase) ? 85 : score;
  });
  if (results.length > 0 || words.length === 1) return results;
  // "phq 9" and "cha2ds2 vasc" are single names typed with a space.
  return rank(calculations, [joined], (word, entry) =>
    entry.id.startsWith(word) || entry.compactName.startsWith(word) ? 60 : 0,
  );
}

/** As searchCalculations, but when nothing matches, `close` is true and the results allow for spelling mistakes. */
export function searchWithSuggestions(
  calculations: readonly Calculation[],
  query: string,
): { results: Calculation[]; close: boolean } {
  const results = searchCalculations(calculations, query);
  if (results.length > 0) return { results, close: false };
  const { words } = readQuery(query);
  const suggestions = words.length > 0 ? rank(calculations, words, closeScore) : [];
  return { results: suggestions, close: suggestions.length > 0 };
}
