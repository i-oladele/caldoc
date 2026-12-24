import { number, measured, SEX, weightKg, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig, UnitOption } from '@/calculators/types';

const LENGTH: UnitOption[] = [
  { value: 'mm', label: 'mm', factor: 0.1 },
  { value: 'cm', label: 'cm', factor: 1 },
];

export const lvMassConfig: CalculatorConfig = {
  id: 'lv-mass',
  name: 'Left Ventricular Mass Index',
  description: 'LV mass, relative wall thickness and geometry from echocardiography.',
  category: 'cardiology',
  fields: [
    SEX,
    measured('ivs', 'Septal thickness in diastole', LENGTH, 0.3, 4),
    measured('lvid', 'LV internal diameter in diastole', LENGTH, 1.5, 10),
    measured('pw', 'Posterior wall thickness in diastole', LENGTH, 0.3, 4),
    number('height', 'Height', 100, 230, 'cm'),
    weightKg(20, 300),
  ],
  calculate: v => {
    const [ivs, lvid, pw] = [num(v, 'ivs'), num(v, 'lvid'), num(v, 'pw')];
    const mass = 0.8 * 1.04 * ((ivs + lvid + pw) ** 3 - lvid ** 3) + 0.6;
    const bsa = Math.sqrt((num(v, 'height') * num(v, 'weight')) / 3600);
    const index = mass / bsa;
    const rwt = round((2 * pw) / lvid, 4);
    const limit = v.sex === 'male' ? 115 : 95;
    const hypertrophy = index > limit;
    const thick = rwt > 0.42;
    return {
      result: round(index, 1),
      headline: hypertrophy ? (thick ? 'Concentric hypertrophy' : 'Eccentric hypertrophy') : thick ? 'Concentric remodelling' : 'Normal geometry',
      interpretation:
        `• LV mass ${show(mass)} g\n• Indexed to body surface area ${show(index)} g/m² (normal up to ${limit})\n• Relative wall thickness ${show(rwt, 2)} (normal up to 0.42)\n\n` +
        (hypertrophy
          ? 'Hypertrophy raises the risk of heart failure, arrhythmia and stroke. Look for hypertension, aortic stenosis and cardiomyopathy, and treat blood pressure fully.'
          : thick
            ? 'An early change of pressure overload, common in hypertension. Control blood pressure.'
            : 'LV mass and wall thickness are within the normal range.') +
        '\n\nSmall measurement errors are cubed, so repeat borderline values.',
      status: hypertrophy ? 'danger' : thick ? 'warning' : 'success',
    };
  },
  formula: 'LV mass (g) = 0.8 × 1.04 × [(IVS + LVID + PW)³ − LVID³] + 0.6 (in cm)\nIndex = mass ÷ body surface area (Mosteller)\nRelative wall thickness = 2 × PW ÷ LVID\n\nHypertrophy: above 115 g/m² in men, 95 g/m² in women',
  references: [
    'Devereux RB, Alonso DR, Lutas EM, et al. Echocardiographic assessment of left ventricular hypertrophy: comparison to necropsy findings. Am J Cardiol. 1986;57(6):450-458.',
    'Lang RM, Badano LP, Mor-Avi V, et al. Recommendations for cardiac chamber quantification by echocardiography in adults. J Am Soc Echocardiogr. 2015;28(1):1-39.e14.',
  ],
  resultUnit: 'g/m²',
};

export default lvMassConfig;
