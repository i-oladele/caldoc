import { measured, choice, check, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';
import { CREATININE } from '@/calculators/units';

export const kdigoAkiConfig: CalculatorConfig = {
  id: 'kdigo-aki',
  name: 'AKI Stage (KDIGO)',
  description: 'Stages acute kidney injury from creatinine and urine output.',
  category: 'nephrology',
  fields: [
    measured('baseline', 'Baseline creatinine', CREATININE, 0.1, 20, { hint: 'The best recent value, within 7 days if possible.' }),
    measured('current', 'Current creatinine', CREATININE, 0.1, 40),
    check('within48h', 'The rise happened within 48 hours'),
    choice('urine', 'Urine output', [
      ['0.5 mL/kg/hour or more, or not known', '0'],
      ['Below 0.5 mL/kg/hour for 6 to 12 hours', '1'],
      ['Below 0.5 mL/kg/hour for 12 hours or more', '2'],
      ['Below 0.3 mL/kg/hour for 24 hours, or none for 12 hours', '3'],
    ]),
    check('dialysis', 'Dialysis started for this injury'),
  ],
  calculate: v => {
    const [baseline, current] = [num(v, 'baseline'), num(v, 'current')];
    const ratio = round(current / baseline, 4);
    // 0.3 mg/dL is 26.5 µmol/L, and 4.0 mg/dL is 353.6 µmol/L.
    const rise = v.within48h === true && round(current - baseline, 4) >= 0.2998;
    const aki = ratio >= 1.5 || rise;
    const byCreatinine = !aki ? 0 : ratio >= 3 || current >= 3.9999 ? 3 : ratio >= 2 ? 2 : 1;
    const stage = v.dialysis === true ? 3 : Math.max(byCreatinine, num(v, 'urine'));
    return {
      result: stage,
      headline: stage === 0 ? 'Criteria for AKI not met' : `AKI stage ${stage}`,
      interpretation:
        `Creatinine is ${show(ratio, 1)} times baseline.\n\n` +
        (stage === 0
          ? 'Keep checking creatinine and urine output if the patient is at risk.'
          : '• Look for the cause: low volume, sepsis, malaria, obstruction, nephrotoxic medicines and herbal remedies, pre-eclampsia, glomerular disease.\n' +
            '• Correct volume and blood pressure, stop nephrotoxic medicines, and adjust doses.\n• Check potassium and acid-base, dip the urine, and scan the kidneys.' +
            (stage >= 2 ? '\n• Discuss with a kidney team early. Dialysis is needed for resistant hyperkalaemia, acidosis, fluid overload or uraemia.' : '')),
      status: stage === 0 ? 'success' : stage === 1 ? 'warning' : 'danger',
    };
  },
  formula: 'Stage 1: creatinine 1.5 to 1.9 × baseline, or a rise of 0.3 mg/dL (26.5 µmol/L) within 48 hours; or urine < 0.5 mL/kg/h for 6 to 12 hours\nStage 2: 2.0 to 2.9 × baseline; or urine < 0.5 mL/kg/h for 12 hours or more\nStage 3: 3.0 × baseline or more, or 4.0 mg/dL (353.6 µmol/L) or more, or dialysis; or urine < 0.3 mL/kg/h for 24 hours, or none for 12 hours\n\nThe higher stage counts.',
  references: [
    'Kidney Disease: Improving Global Outcomes (KDIGO) Acute Kidney Injury Work Group. KDIGO clinical practice guideline for acute kidney injury. Kidney Int Suppl. 2012;2(1):1-138.',
  ],
  resultUnit: 'stage',
};

export default kdigoAkiConfig;
