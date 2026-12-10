import { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';
import { CDC_BMI_FOR_AGE_FEMALE, CDC_BMI_FOR_AGE_MALE, CdcBmiRow } from '@/data/cdcBmiForAge';
import { inverseNormalCdf, normalCdf } from '@/utils/statistics';

const num = (value: CalculatorValues[string]) => parseFloat(String(value ?? ''));

/** Row for the completed month of age (CDC half-month convention: 48.5 = 48.0 to <49.0 months). */
function rowForAge(rows: readonly CdcBmiRow[], ageMonths: number): CdcBmiRow {
  const target = Math.floor(ageMonths) + 0.5;
  const row = rows.find(r => r[0] === target);
  if (!row) {
    throw new Error('Age is outside the CDC BMI-for-age range (2 to 20 years)');
  }
  return row;
}

export interface BmiPercentileResult {
  bmi: number;
  percentile: number;
  zScore: number;
  percentOfP95: number;
}

/**
 * BMI percentile and z-score from the CDC Extended BMI-for-age growth charts.
 * Up to the 95th percentile the LMS method is used; above it, the extended method
 * (percentile = 90 + 10 × Φ((BMI − P95) / sigma)).
 */
export function cdcBmiPercentile(sex: 'male' | 'female', ageYears: number, bmi: number): BmiPercentileResult {
  const rows = sex === 'male' ? CDC_BMI_FOR_AGE_MALE : CDC_BMI_FOR_AGE_FEMALE;
  const [, L, M, S, sigma, P95] = rowForAge(rows, ageYears * 12);

  let percentile: number;
  let zScore: number;
  if (bmi <= P95) {
    zScore = (Math.pow(bmi / M, L) - 1) / (L * S);
    percentile = normalCdf(zScore) * 100;
  } else {
    percentile = 90 + 10 * normalCdf((bmi - P95) / sigma);
    zScore = inverseNormalCdf(Math.min(percentile / 100, 1 - 1e-12));
  }

  return { bmi, percentile, zScore, percentOfP95: (bmi / P95) * 100 };
}

const formatPercentile = (p: number) => {
  if (p >= 99.9) return '>99.9th';
  if (p < 0.1) return '<0.1st';
  const rounded = Math.round(p * 10) / 10;
  return `${rounded.toFixed(1)}th`;
};

export const bmiPercentileConfig: CalculatorConfig = {
  id: 'bmi-percentile',
  name: 'BMI Percentile (for children)',
  description: 'BMI-for-age percentile and weight category for children and teens aged 2 to 20, using the CDC growth charts.',
  category: 'Pediatrics',
  fields: [
    {
      id: 'age',
      type: 'number',
      label: 'Age',
      placeholder: 'Age in years, e.g. 9.5',
      unit: 'years',
      keyboardType: 'decimal-pad',
      min: 2,
      max: 20
    },
    {
      id: 'sex',
      type: 'radio',
      label: 'Sex',
      options: [
        { label: 'Male', value: 'male' },
        { label: 'Female', value: 'female' }
      ]
    },
    {
      id: 'weight',
      type: 'number',
      label: 'Weight',
      placeholder: 'Enter weight',
      unit: 'kg',
      keyboardType: 'decimal-pad'
    },
    {
      id: 'height',
      type: 'number',
      label: 'Height',
      placeholder: 'Enter height',
      unit: 'cm',
      keyboardType: 'decimal-pad'
    }
  ],
  validate: (values: CalculatorValues) => {
    const age = num(values.age);
    const weight = num(values.weight);
    const height = num(values.height);
    const errors: Record<string, string> = {};

    if (isNaN(age) || age < 2 || age > 20) {
      errors.age = 'Age must be between 2 and 20 years';
    }
    if (values.sex !== 'male' && values.sex !== 'female') {
      errors.sex = 'Please select sex';
    }
    if (isNaN(weight) || weight < 5 || weight > 300) {
      errors.weight = 'Weight must be between 5 and 300 kg';
    }
    if (isNaN(height) || height < 50 || height > 250) {
      errors.height = 'Height must be between 50 and 250 cm';
    }
    return Object.keys(errors).length > 0 ? errors : null;
  },
  calculate: (values: CalculatorValues) => {
    const age = num(values.age);
    const sex = values.sex === 'female' ? 'female' : 'male';
    const weight = num(values.weight);
    const heightM = num(values.height) / 100;
    const bmi = weight / (heightM * heightM);

    const { percentile, zScore, percentOfP95 } = cdcBmiPercentile(sex, age, bmi);

    let category: string;
    let status: CalculationStatus;
    if (percentile < 5) {
      category = 'Underweight (below the 5th percentile)';
      status = 'warning';
    } else if (percentile < 85) {
      category = 'Healthy weight (5th to below the 85th percentile)';
      status = 'success';
    } else if (percentile < 95) {
      category = 'Overweight (85th to below the 95th percentile)';
      status = 'warning';
    } else if (percentOfP95 >= 140 || bmi >= 40) {
      category = 'Class 3 obesity (≥140% of the 95th percentile, or BMI ≥40)';
      status = 'danger';
    } else if (percentOfP95 >= 120 || bmi >= 35) {
      category = 'Class 2 obesity (≥120% of the 95th percentile, or BMI ≥35)';
      status = 'danger';
    } else {
      category = 'Class 1 obesity (at or above the 95th percentile)';
      status = 'danger';
    }

    const interpretation =
      `${category}\n` +
      `• BMI: ${bmi.toFixed(1)} kg/m²\n` +
      `• Percentile: ${formatPercentile(percentile)}\n` +
      `• z-score: ${zScore.toFixed(2)}\n` +
      `• ${percentOfP95.toFixed(0)}% of the 95th percentile for age and sex`;

    return {
      result: Math.round(percentile * 10) / 10,
      status,
      interpretation
    };
  },
  formula: 'BMI = weight (kg) / height (m)²\n\n' +
           'Percentile from the CDC Extended BMI-for-age growth charts (2–20 years), by sex and month of age:\n' +
           '• Up to the 95th percentile (LMS method): z = ((BMI / M)^L − 1) / (L × S); percentile = Φ(z)\n' +
           '• Above the 95th percentile: percentile = 90 + 10 × Φ((BMI − P95) / σ)\n\n' +
           'Weight categories (CDC; AAP 2023 guideline):\n' +
           '• Underweight: <5th percentile\n' +
           '• Healthy weight: 5th to <85th percentile\n' +
           '• Overweight: 85th to <95th percentile\n' +
           '• Class 1 obesity: ≥95th percentile\n' +
           '• Class 2 obesity: ≥120% of the 95th percentile, or BMI ≥35\n' +
           '• Class 3 obesity: ≥140% of the 95th percentile, or BMI ≥40\n\n' +
           'Age is used in completed months. For children under 2, use the WHO growth standards instead.',
  references: [
    'Kuczmarski RJ, Ogden CL, Guo SS, et al. 2000 CDC Growth Charts for the United States: methods and development. Vital Health Stat 11. 2002;(246):1-190.',
    'Wei R, Ogden CL, Parsons VL, Freedman DS, Hales CM. A method for calculating BMI z-scores and percentiles above the 95th percentile of the CDC growth charts. Ann Hum Biol. 2020;47(6):514-521.',
    'Hampl SE, Hassink SG, Skinner AC, et al. Clinical Practice Guideline for the Evaluation and Treatment of Children and Adolescents With Obesity. Pediatrics. 2023;151(2):e2022060640.'
  ],
  resultUnit: 'percentile'
};

export default bmiPercentileConfig;
