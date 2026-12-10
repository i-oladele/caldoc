import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { CHOLESTEROL } from '@/calculators/units';

export interface FraminghamInputs {
  sex: 'male' | 'female';
  age: number;
  totalCholesterol: number; // mg/dL
  hdlCholesterol: number; // mg/dL
  systolicBP: number; // mmHg
  treatedBP: boolean;
  smoker: boolean;
  diabetes: boolean;
}

/**
 * Regression coefficients, 10-year baseline survival and mean linear predictor of the
 * general cardiovascular disease model using lipids (D'Agostino et al., Circulation 2008).
 */
const MODEL = {
  male: {
    lnAge: 3.06117, lnTotalCholesterol: 1.1237, lnHdl: -0.93263,
    lnSbpUntreated: 1.93303, lnSbpTreated: 1.99881, smoker: 0.65451, diabetes: 0.57367,
    baselineSurvival: 0.88936, mean: 23.9802,
  },
  female: {
    lnAge: 2.32888, lnTotalCholesterol: 1.20904, lnHdl: -0.70833,
    lnSbpUntreated: 2.76157, lnSbpTreated: 2.82263, smoker: 0.52873, diabetes: 0.69154,
    baselineSurvival: 0.95012, mean: 26.1931,
  },
} as const;

/** 10-year risk (%) of cardiovascular disease: risk = 1 − S₀^exp(ΣβX − mean). */
export function framinghamRisk(i: FraminghamInputs): number {
  const m = MODEL[i.sex];
  const sum =
    m.lnAge * Math.log(i.age) +
    m.lnTotalCholesterol * Math.log(i.totalCholesterol) +
    m.lnHdl * Math.log(i.hdlCholesterol) +
    (i.treatedBP ? m.lnSbpTreated : m.lnSbpUntreated) * Math.log(i.systolicBP) +
    (i.smoker ? m.smoker : 0) +
    (i.diabetes ? m.diabetes : 0);
  return (1 - Math.pow(m.baselineSurvival, Math.exp(sum - m.mean))) * 100;
}

export const framinghamConfig: CalculatorConfig = {
  id: 'framingham',
  name: 'Cardiovascular Risk (Framingham Score)',
  description:
    "10-year risk of cardiovascular disease (Framingham general CVD model, D'Agostino 2008) for adults aged 30 to 74 without cardiovascular disease.",
  category: 'cardiology',
  fields: [
    {
      id: 'sex',
      type: 'radio',
      label: 'Sex',
      options: [
        { label: 'Male', value: 'male' },
        { label: 'Female', value: 'female' },
      ],
    },
    {
      id: 'age',
      type: 'number',
      label: 'Age',
      min: 30,
      max: 74,
      unit: 'years',
      hint: 'The model was derived in people aged 30 to 74.',
      keyboardType: 'number-pad',
    },
    {
      id: 'totalCholesterol',
      type: 'number',
      label: 'Total cholesterol',
      min: 70,
      max: 500,
      units: CHOLESTEROL,
      keyboardType: 'decimal-pad',
    },
    {
      id: 'hdlCholesterol',
      type: 'number',
      label: 'HDL cholesterol',
      min: 10,
      max: 200,
      units: CHOLESTEROL,
      keyboardType: 'decimal-pad',
    },
    {
      id: 'systolicBP',
      type: 'number',
      label: 'Systolic blood pressure',
      min: 70,
      max: 260,
      unit: 'mmHg',
      keyboardType: 'number-pad',
    },
    { id: 'treatedBP', type: 'checkbox', label: 'On treatment for high blood pressure' },
    { id: 'smoker', type: 'checkbox', label: 'Current smoker' },
    { id: 'diabetes', type: 'checkbox', label: 'Diabetes' },
  ],
  validate: (values: CalculatorValues) =>
    num(values, 'hdlCholesterol') >= num(values, 'totalCholesterol')
      ? { hdlCholesterol: 'HDL cholesterol must be lower than total cholesterol.' }
      : null,
  calculate: (values: CalculatorValues) => {
    const risk = framinghamRisk({
      sex: values.sex === 'female' ? 'female' : 'male',
      age: num(values, 'age'),
      totalCholesterol: num(values, 'totalCholesterol'),
      hdlCholesterol: num(values, 'hdlCholesterol'),
      systolicBP: num(values, 'systolicBP'),
      treatedBP: values.treatedBP === true,
      smoker: values.smoker === true,
      diabetes: values.diabetes === true,
    });

    const status: CalculationStatus = risk < 10 ? 'success' : risk < 20 ? 'warning' : 'danger';

    return {
      result: Math.round(risk * 10) / 10,
      status,
      interpretation:
        'Estimated 10-year risk of cardiovascular disease: coronary heart disease, stroke or TIA, peripheral arterial disease or heart failure.\n\n' +
        'Colour: green under 10%, amber 10–20%, red 20% or more. Treatment thresholds differ between guidelines; use your local guideline ' +
        '(for example the Pooled Cohort Equations, QRISK3 or SCORE2, which are calibrated for other populations).',
    };
  },
  formula:
    'Risk = 1 − S₀^exp(ΣβX − mean), with X the natural logarithm of age, total cholesterol, HDL cholesterol and systolic BP (mg/dL, mmHg), ' +
    'and 1 or 0 for smoking and diabetes.\n\n' +
    'Men: β = 3.06117 ln age + 1.12370 ln TC − 0.93263 ln HDL + 1.93303 ln SBP (untreated) or 1.99881 ln SBP (treated) ' +
    '+ 0.65451 smoker + 0.57367 diabetes; S₀ = 0.88936; mean = 23.9802\n\n' +
    'Women: β = 2.32888 ln age + 1.20904 ln TC − 0.70833 ln HDL + 2.76157 ln SBP (untreated) or 2.82263 ln SBP (treated) ' +
    '+ 0.52873 smoker + 0.69154 diabetes; S₀ = 0.95012; mean = 26.1931',
  references: [
    "D'Agostino RB Sr, Vasan RS, Pencina MJ, et al. General cardiovascular risk profile for use in primary care: the Framingham Heart Study. Circulation. 2008;117(6):743-753.",
    'Framingham Heart Study. Cardiovascular Disease (10-year risk). https://www.framinghamheartstudy.org/fhs-risk-functions/cardiovascular-disease-10-year-risk/',
  ],
  resultUnit: '%',
};

export default framinghamConfig;
