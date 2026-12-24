import { number, measured, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';
import { HEMOGLOBIN } from '@/calculators/units';

export const redCellIndicesConfig: CalculatorConfig = {
  id: 'red-cell-indices',
  name: 'Red Cell Indices (MCV, MCH, MCHC)',
  description: 'Size and haemoglobin content of red cells from PCV, Hb and red cell count.',
  category: 'hematology',
  fields: [
    measured('hemoglobin', 'Haemoglobin', HEMOGLOBIN, 1, 25),
    number('pcv', 'PCV (haematocrit)', 5, 75, '%'),
    number('rbc', 'Red cell count', 0.5, 10, '× 10¹²/L'),
  ],
  calculate: v => {
    const [hb, pcv, rbc] = [num(v, 'hemoglobin'), num(v, 'pcv'), num(v, 'rbc')];
    const mcv = (pcv * 10) / rbc;
    const mch = (hb * 10) / rbc;
    const mchc = (hb * 100) / pcv;
    const [size, causes, status]: [string, string, CalculationStatus] =
      mcv < 80
        ? ['Microcytic', 'Think of iron deficiency, thalassaemia trait, chronic disease and lead poisoning.', 'warning']
        : mcv > 100
          ? ['Macrocytic', 'Think of folate or B12 deficiency, alcohol, liver disease, hypothyroidism, a high reticulocyte count, and medicines such as hydroxyurea and zidovudine.', 'warning']
          : ['Normocytic', 'If the patient is anaemic, think of blood loss, haemolysis (including sickle cell disease and malaria), chronic disease and kidney disease.', 'success'];
    return {
      result: round(mcv, 1),
      headline: `${size}${mch < 27 ? ', hypochromic' : ''}`,
      interpretation:
        `• MCV ${show(mcv, 1)} fL (normal 80 to 100)\n• MCH ${show(mch, 1)} pg (normal 27 to 33)\n• MCHC ${show(mchc, 1)} g/dL (normal 32 to 36)\n\n${causes}` +
        (mchc > 38 ? '\n\nAn MCHC this high is rarely real: check the measurements, and look for cold agglutinins, haemolysis or lipaemia in the sample.' : ''),
      status,
    };
  },
  formula: 'MCV (fL) = PCV (%) × 10 ÷ red cell count\nMCH (pg) = Hb (g/dL) × 10 ÷ red cell count\nMCHC (g/dL) = Hb (g/dL) × 100 ÷ PCV (%)',
  references: [
    'Bain BJ, Bates I, Laffan MA, editors. Dacie and Lewis practical haematology. 12th ed. London: Elsevier; 2017.',
  ],
  resultUnit: 'fL (MCV)',
};

export default redCellIndicesConfig;
