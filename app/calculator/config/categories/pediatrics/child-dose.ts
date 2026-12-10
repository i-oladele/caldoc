import { CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));

export const childDoseConfig: CalculatorConfig = {
  id: 'child-dose',
  name: "Pediatric Dose (Young's Rule)",
  description: "Rough age-based estimate of a child's dose from the adult dose. Prefer weight-based dosing from a paediatric formulary.",
  category: 'Pediatrics',
  fields: [
    {
      id: 'adultDose',
      type: 'number',
      label: 'Adult Dose',
      placeholder: 'Enter adult dose',
      unit: 'mg',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'age',
      type: 'number',
      label: 'Age',
      placeholder: 'Age in years (1–12)',
      unit: 'years',
      keyboardType: 'decimal-pad'
    }
  ],
  validate: (values: CalculatorValues) => {
    const errors: Record<string, string> = {};
    const adultDose = num(values.adultDose);
    const age = num(values.age);
    if (isNaN(adultDose) || adultDose <= 0) {
      errors.adultDose = 'Adult dose must be a positive number';
    }
    if (isNaN(age) || age < 1 || age > 12) {
      errors.age = "Young's rule applies to children aged 1 to 12 years";
    }
    return Object.keys(errors).length > 0 ? errors : null;
  },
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
