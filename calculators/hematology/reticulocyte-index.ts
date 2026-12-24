import { number, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const reticulocyteIndexConfig: CalculatorConfig = {
  id: 'reticulocyte-index',
  name: 'Reticulocyte Production Index',
  description: 'Whether the bone marrow is responding to anaemia.',
  category: 'hematology',
  fields: [number('reticulocytes', 'Reticulocytes', 0, 60, '%'), number('pcv', 'PCV (haematocrit)', 5, 60, '%')],
  calculate: v => {
    const pcv = num(v, 'pcv');
    const maturation = pcv >= 40 ? 1 : pcv >= 30 ? 1.5 : pcv >= 20 ? 2 : 2.5;
    const corrected = num(v, 'reticulocytes') * (pcv / 45);
    const index = corrected / maturation;
    const band: [string, string, CalculationStatus] =
      index < 2
        ? ['Inadequate marrow response', 'In an anaemic patient this suggests reduced production: deficiency of iron, folate or B12, chronic or kidney disease, marrow failure, or an aplastic crisis in sickle cell disease.', 'warning']
        : index <= 3
          ? ['Borderline response', 'Between 2 and 3 is hard to interpret. Repeat the count in a few days.', 'warning']
          : ['Good marrow response', 'In an anaemic patient this suggests blood loss or haemolysis, such as malaria, sickle cell disease, G6PD deficiency or autoimmune haemolysis.', 'success'];
    return {
      result: round(index, 2),
      headline: band[0],
      interpretation: `Corrected reticulocyte count: ${show(corrected, 1)}%.\n\n${band[1]}\n\nOnly useful in anaemia: about 1 is normal in people who are not anaemic.`,
      status: band[2],
    };
  },
  formula: 'Corrected count (%) = reticulocytes (%) × PCV ÷ 45\nIndex = corrected count ÷ maturation time\n\nMaturation time: PCV 40% or more 1 day; 30 to 39% 1.5; 20 to 29% 2; under 20% 2.5',
  references: [
    'Hillman RS, Finch CA. Erythropoiesis: normal and abnormal. Semin Hematol. 1967;4(4):327-336.',
    'Koepke JF, Koepke JA. Reticulocytes. Clin Lab Haematol. 1986;8(3):169-179.',
  ],
  resultUnit: 'index',
};

export default reticulocyteIndexConfig;
