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
  metabolism: ['electrolytes', 'biochemistry', 'endocrine'],
  nephrology: ['kidney', 'renal'],
  neurology: ['brain', 'neuro'],
  obstetrics: ['pregnancy', 'pregnant', 'antenatal', 'obs'],
  pediatrics: ['children', 'child', 'paediatric', 'pediatric', 'neonate', 'newborn', 'baby', 'infant'],
  pharmacology: ['drug', 'drugs', 'dose', 'dosing', 'medication', 'medicine'],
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
};

/** Lower case, with subscript digits as plain digits (CHA₂DS₂ -> cha2ds2). */
const normalise = (text: string) =>
  text.toLowerCase().replace(/[₀-₉]/g, digit => String.fromCharCode(digit.charCodeAt(0) - 0x2080 + 48));

/** How well one search word matches a calculator; 0 for no match. */
function wordScore(word: string, calc: Calculation): number {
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
 * Calculators matching every word of the query, best matches first (names that start with the
 * query, then other name matches, keywords, specialty and description). An empty query returns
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
