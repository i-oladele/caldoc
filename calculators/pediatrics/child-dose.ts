import { CalculatorConfig, CalculatorValues } from '@/calculators/types';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));

export const childDoseConfig: CalculatorConfig = {
  id: 'child-dose',
  name: "Pediatric Dose (Young's Rule)",
  description: "Rough age-based estimate of a child's dose from the adult dose. Prefer weight-based dosing from a paediatric formulary.",
  category: 'pediatrics',
  fields: [
    {
      id: 'adultDose',
      min: 0.001,
      max: 20000,
      type: 'number',
      label: 'Adult Dose',
      placeholder: 'Enter adult dose',
      unit: 'mg',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'age',
      min: 1,
      max: 12,
      hint: 'Young\'s rule is for children aged 1 to 12 years.',
      type: 'number',
      label: 'Age',
      placeholder: 'Age in years (1–12)',
      unit: 'years',
      keyboardType: 'decimal-pad',
    }
  ],
  calculate: (values: CalculatorValues) => {
    const adultDose = num(values.adultDose);
    const age = num(values.age);
    const childDose = (age * adultDose) / (age + 12);

    return {
      result: Math.round(childDose * 10) / 10,
      status: 'warning',
      interpretation:
        `Estimated dose: ${childDose.toFixed(1)} mg (Young's rule)\n\n` +
        "Young's rule is a historical approximation based on age alone. It ignores weight, body surface area and the different way children handle drugs. " +
        'Check the dose against a paediatric formulary (such as the BNF for Children) and use weight-based dosing where available.'
    };
  },
  formula: "Young's rule: child dose = adult dose × age (years) / (age + 12)\n\nFor children aged 1 to 12 years.",
  references: [
    'Johnson TN. The problems in scaling adult drug doses to children. Arch Dis Child. 2008;93(3):207-211.'
  ],
  resultUnit: 'mg'
};

export default childDoseConfig;
