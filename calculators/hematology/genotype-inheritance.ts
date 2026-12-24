import { choice } from '@/calculators/fields';
import type { CalculatorConfig } from '@/calculators/types';

const GENOTYPES: [string, string][] = [['AA', 'AA'], ['AS', 'AS'], ['AC', 'AC'], ['SS', 'SS'], ['SC', 'SC'], ['CC', 'CC']];

export const genotypeInheritanceConfig: CalculatorConfig = {
  id: 'genotype-inheritance',
  name: 'Haemoglobin Genotype Inheritance',
  description: 'Chance of sickle cell disease in each child from the parents’ genotypes.',
  category: 'hematology',
  fields: [choice('parent1', 'First parent', GENOTYPES), choice('parent2', 'Second parent', GENOTYPES)],
  calculate: v => {
    const counts = new Map<string, number>();
    for (const a of String(v.parent1)) {
      for (const b of String(v.parent2)) {
        // Genotypes are written A before S before C.
        const child = [a, b].sort((x, y) => 'ASC'.indexOf(x) - 'ASC'.indexOf(y)).join('');
        counts.set(child, (counts.get(child) ?? 0) + 25);
      }
    }
    const disease = (counts.get('SS') ?? 0) + (counts.get('SC') ?? 0);
    const lines = [...counts]
      .sort(([x], [y]) => GENOTYPES.findIndex(([g]) => g === x) - GENOTYPES.findIndex(([g]) => g === y))
      .map(([genotype, percent]) => `• ${genotype}: ${percent}%`);
    return {
      result: disease,
      headline: disease === 0 ? 'No sickle cell disease expected in the children' : `${disease}% chance of sickle cell disease in each child`,
      interpretation:
        `Chance for each pregnancy:\n${lines.join('\n')}\n\n` +
        'SS and SC are sickle cell disease. AS and AC are carriers, who are usually well. CC is a mild haemolytic anaemia.\n\n' +
        'The chance is the same in every pregnancy: earlier children do not change it.\n\n' +
        (disease > 0
          ? 'Offer genetic counselling, which can cover testing during pregnancy, IVF with embryo testing, and newborn screening. The choice belongs to the couple.\n\n'
          : '') +
        'Confirm both genotypes in a reliable laboratory (HPLC or electrophoresis), more than once if a decision depends on it. A recent transfusion can give a wrong result, and beta thalassaemia trait is missed by basic tests: with S it can also cause sickle cell disease.',
      status: disease === 0 ? 'success' : disease >= 50 ? 'danger' : 'warning',
    };
  },
  formula: 'Each parent passes on one of their two genes at random, so each of the four combinations has a 25% chance.\n\nSickle cell disease = chance of SS + chance of SC',
  references: [
    'Piel FB, Steinberg MH, Rees DC. Sickle cell disease. N Engl J Med. 2017;376(16):1561-1573.',
    'Adewoyin AS. Management of sickle cell disease: a review for physician education in Nigeria (sub-Saharan Africa). Anemia. 2015;2015:791498.',
  ],
  resultUnit: '% per child',
};

export default genotypeInheritanceConfig;
