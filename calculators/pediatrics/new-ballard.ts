import { round } from '@/calculators/fields';
import { scoreFields, scoreTotal, scoreFormula, type ScoreItem } from '@/calculators/score';
import type { CalculatorConfig } from '@/calculators/types';

const ITEMS: ScoreItem[] = [
  {
    id: 'posture',
    label: 'Posture',
    options: [['Arms and legs extended', 0], ['Slight flexion of hips and knees', 1], ['Stronger flexion of legs', 2], ['Legs flexed and abducted, arms partly flexed', 3], ['Full flexion of arms and legs', 4]],
  },
  { id: 'squareWindow', label: 'Square window (wrist)', options: [['Over 90°', -1], ['90°', 0], ['60°', 1], ['45°', 2], ['30°', 3], ['0°', 4]] },
  { id: 'armRecoil', label: 'Arm recoil', options: [['180°, no recoil', 0], ['140 to 180°', 1], ['110 to 140°', 2], ['90 to 110°', 3], ['Below 90°', 4]] },
  { id: 'poplitealAngle', label: 'Popliteal angle', options: [['180°', -1], ['160°', 0], ['140°', 1], ['120°', 2], ['100°', 3], ['90°', 4], ['Below 90°', 5]] },
  {
    id: 'scarfSign',
    label: 'Scarf sign: how far the elbow reaches',
    options: [['Wraps round the neck', -1], ['Far armpit line', 0], ['Between far armpit and midline', 1], ['Midline', 2], ['Not quite the midline', 3], ['Near armpit line', 4]],
  },
  {
    id: 'heelToEar',
    label: 'Heel to ear: how far the foot reaches',
    options: [['To the ear', -1], ['Close to the ear', 0], ['Near the face', 1], ['Level with the chin or nipple', 2], ['Only to the umbilicus', 3], ['Barely lifts, knee well bent', 4]],
  },
  {
    id: 'skin',
    label: 'Skin',
    options: [['Sticky, friable, transparent', -1], ['Gelatinous, red, translucent', 0], ['Smooth pink, visible veins', 1], ['Superficial peeling or rash, few veins', 2], ['Cracking, pale areas, rare veins', 3], ['Parchment, deep cracking, no vessels', 4], ['Leathery, cracked, wrinkled', 5]],
  },
  { id: 'lanugo', label: 'Lanugo', options: [['None (very preterm)', -1], ['Sparse', 0], ['Abundant', 1], ['Thinning', 2], ['Bald areas', 3], ['Mostly bald', 4]] },
  {
    id: 'plantar',
    label: 'Plantar surface',
    options: [['Heel to toe under 40 mm', -2], ['Heel to toe 40 to 50 mm', -1], ['Over 50 mm, no crease', 0], ['Faint red marks', 1], ['Anterior transverse crease only', 2], ['Creases on front two-thirds', 3], ['Creases over the whole sole', 4]],
  },
  { id: 'breast', label: 'Breast', options: [['Imperceptible', -1], ['Barely perceptible', 0], ['Flat areola, no bud', 1], ['Stippled areola, 1 to 2 mm bud', 2], ['Raised areola, 3 to 4 mm bud', 3], ['Full areola, 5 to 10 mm bud', 4]] },
  {
    id: 'eyeEar',
    label: 'Eye and ear',
    options: [['Lids tightly fused', -2], ['Lids loosely fused', -1], ['Lids open; pinna flat, stays folded', 0], ['Slightly curved pinna, soft, slow recoil', 1], ['Well-curved pinna, soft, ready recoil', 2], ['Formed and firm, instant recoil', 3], ['Thick cartilage, ear stiff', 4]],
  },
  {
    id: 'genitals',
    label: 'Genitals',
    hint: 'Male / female.',
    options: [
      ['Scrotum flat, smooth / clitoris prominent, labia flat', -1],
      ['Scrotum empty, faint rugae / clitoris prominent, small labia minora', 0],
      ['Testes in upper canal, rare rugae / clitoris prominent, enlarging minora', 1],
      ['Testes descending, few rugae / majora and minora equally prominent', 2],
      ['Testes down, good rugae / majora large, minora small', 3],
      ['Testes pendulous, deep rugae / majora cover clitoris and minora', 4],
    ],
  },
];

export const newBallardConfig: CalculatorConfig = {
  id: 'new-ballard',
  name: 'New Ballard Score',
  description: 'Gestational age of a newborn from examination.',
  category: 'pediatrics',
  fields: scoreFields(ITEMS),
  calculate: v => {
    const total = scoreTotal(ITEMS, v);
    const weeks = 24 + 0.4 * total;
    const status = weeks < 32 ? 'danger' : weeks < 37 ? 'warning' : 'success';
    return {
      result: round(weeks, 1),
      headline: `Score ${total}: ${weeks < 28 ? 'extremely preterm' : weeks < 32 ? 'very preterm' : weeks < 37 ? 'moderate to late preterm' : weeks < 42 ? 'term' : 'post-term'}`,
      interpretation:
        'Accurate to about 2 weeks either way. Best done between 12 and 24 hours of age, and as early as possible under 26 weeks.\n\n' +
        'An early ultrasound scan or certain dates are more reliable. The score tends to overestimate age in growth-restricted and very preterm babies.',
      status,
    };
  },
  formula: `Gestational age (weeks) = 24 + 0.4 × total score (−10 to 50)\n\n${scoreFormula(ITEMS)}`,
  references: [
    'Ballard JL, Khoury JC, Wedig K, et al. New Ballard Score, expanded to include extremely premature infants. J Pediatr. 1991;119(3):417-423.',
    'Singhal R, Jain S, Chawla D, Guglani V. Accuracy of New Ballard Score in small-for-gestational age neonates. J Trop Pediatr. 2017;63(6):489-494.',
  ],
  resultUnit: 'weeks',
};

export default newBallardConfig;
