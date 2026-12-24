import { measured, choice, round, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';
import { HEMOGLOBIN } from '@/calculators/units';

/** Lowest haemoglobin (g/L) for: no anaemia, mild, moderate. Anything lower is severe. */
const CUTOFFS: Record<string, [label: string, normal: number, mild: number, moderate: number]> = {
  '6-23m': ['Child 6 to 23 months', 105, 95, 70],
  '24-59m': ['Child 24 to 59 months', 110, 100, 70],
  '5-11y': ['Child 5 to 11 years', 115, 110, 80],
  '12-14y': ['Child 12 to 14 years', 120, 110, 80],
  woman: ['Woman, not pregnant', 120, 110, 80],
  man: ['Man', 130, 110, 80],
  trimester1: ['Pregnant, first trimester', 110, 100, 70],
  trimester2: ['Pregnant, second trimester', 105, 95, 70],
  trimester3: ['Pregnant, third trimester', 110, 100, 70],
};

export const anaemiaSeverityConfig: CalculatorConfig = {
  id: 'anaemia-severity',
  name: 'Anaemia Severity (WHO 2024)',
  description: 'Grades anaemia by haemoglobin, age, sex and pregnancy.',
  category: 'hematology',
  fields: [
    choice('group', 'Patient', Object.entries(CUTOFFS).map(([value, [label]]) => [label, value])),
    measured('hemoglobin', 'Haemoglobin', HEMOGLOBIN, 1, 25),
  ],
  calculate: v => {
    const hb = round(num(v, 'hemoglobin') * 10, 4);
    const [, normal, mild, moderate] = CUTOFFS[String(v.group)];
    const [grade, status, advice]: [string, CalculationStatus, string] =
      hb >= normal
        ? ['No anaemia', 'success', 'Iron deficiency can still be present without anaemia.']
        : hb >= mild
          ? ['Mild anaemia', 'warning', 'Treat the cause. Give iron and folic acid if deficiency is likely, and deworm where hookworm is common.']
          : hb >= moderate
            ? ['Moderate anaemia', 'warning', 'Find the cause: iron deficiency, malaria, sickle cell disease, hookworm, bleeding, chronic infection. Treat, and check haemoglobin again within weeks.']
            : ['Severe anaemia', 'danger', 'Assess now for heart failure, respiratory distress and bleeding. Decide on transfusion from the clinical picture as well as the haemoglobin.'];
    return {
      result: round(hb / 10, 1),
      headline: grade,
      interpretation: `Anaemia in this group is a haemoglobin below ${show(normal / 10, 1)} g/dL (${normal} g/L), and severe below ${show(moderate / 10, 1)} g/dL (${moderate} g/L).\n\n${advice}\n\nCut-offs are for sea level and non-smokers.`,
      status,
    };
  },
  formula: 'Haemoglobin (g/L): no anaemia / mild / moderate / severe\n' +
    Object.values(CUTOFFS)
      .map(([label, normal, mild, moderate]) => `• ${label}: ≥ ${normal} / ${mild} to ${normal - 1} / ${moderate} to ${mild - 1} / < ${moderate}`)
      .join('\n'),
  references: [
    'World Health Organization. Guideline on haemoglobin cutoffs to define anaemia in individuals and populations. Geneva: WHO; 2024.',
  ],
  resultUnit: 'g/dL',
};

export default anaemiaSeverityConfig;
