import { number } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const bpGradeConfig: CalculatorConfig = {
  id: 'bp-grade',
  name: 'Blood Pressure Grade (ISH 2020)',
  description: 'Grades adult office blood pressure.',
  category: 'cardiology',
  fields: [
    number('systolic', 'Systolic BP', 50, 300, 'mmHg', { hint: 'Average of the last two of three readings, seated and rested.' }),
    number('diastolic', 'Diastolic BP', 20, 200, 'mmHg'),
  ],
  validate: v => (num(v, 'diastolic') >= num(v, 'systolic') ? { diastolic: 'Diastolic BP must be lower than systolic BP.' } : null),
  calculate: v => {
    const [s, d] = [num(v, 'systolic'), num(v, 'diastolic')];
    if (s >= 180 || d >= 110) {
      return {
        result: 2,
        headline: 'Grade 2 hypertension: very high',
        interpretation:
          'Look now for damage to the brain, heart, kidneys or eyes: headache with confusion, chest pain, breathlessness, visual loss, weakness.\n\n' +
          '• With acute organ damage: a hypertensive emergency. Admit for controlled IV treatment.\n• Without it: start or restart tablets, and review within days. Do not lower the pressure rapidly.',
        status: 'danger',
      };
    }
    const grade = s >= 160 || d >= 100 ? 2 : s >= 140 || d >= 90 ? 1 : 0;
    const highNormal = grade === 0 && (s >= 130 || d >= 85);
    return {
      result: grade,
      headline: grade === 2 ? 'Grade 2 hypertension' : grade === 1 ? 'Grade 1 hypertension' : highNormal ? 'High-normal' : 'Normal',
      interpretation:
        grade === 2
          ? 'Start medicines now, along with lifestyle advice. A two-drug combination is usual; in Black patients, an ARB with a long-acting calcium channel blocker, or a calcium channel blocker with a thiazide-like diuretic.'
          : grade === 1
            ? 'Confirm on 2 or 3 visits, or with home or ambulatory readings. Give lifestyle advice. Start medicines now if there is organ damage, cardiovascular or kidney disease or diabetes; otherwise after 3 to 6 months if still raised.'
            : highNormal
              ? 'Lifestyle advice: less salt, weight control, activity, less alcohol. Check again within a year, or sooner with other risk factors.'
              : 'Check again within 3 years, or yearly with other risk factors.',
      status: grade === 2 ? 'danger' : grade === 1 || highNormal ? 'warning' : 'success',
    };
  },
  formula: 'Whichever is higher decides the grade:\n• Normal: below 130 and below 85\n• High-normal: 130 to 139 or 85 to 89\n• Grade 1: 140 to 159 or 90 to 99\n• Grade 2: 160 or more, or 100 or more',
  references: [
    'Unger T, Borghi C, Charchar F, et al. 2020 International Society of Hypertension global hypertension practice guidelines. Hypertension. 2020;75(6):1334-1357.',
  ],
  resultUnit: 'grade',
};

export default bpGradeConfig;
