import { number, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const obstetricShockIndexConfig: CalculatorConfig = {
  id: 'obstetric-shock-index',
  name: 'Obstetric Shock Index',
  description: 'Early warning of serious blood loss after birth.',
  category: 'obstetrics',
  fields: [
    number('heartRate', 'Heart rate', 30, 250, '/min'),
    number('systolic', 'Systolic BP', 30, 250, 'mmHg'),
  ],
  calculate: v => {
    const index = round(num(v, 'heartRate') / num(v, 'systolic'), 2);
    const band: [string, string, CalculationStatus] =
      index < 0.9
        ? ['Below the action threshold', 'Severe outcomes are unlikely, but keep measuring blood loss and repeat the reading.', 'success']
        : index < 1.7
          ? ['Raised: act now', 'Call for help. Treat the cause of bleeding, give tranexamic acid within 3 hours of birth, start IV fluids and cross-match blood. In a lower-level centre, refer urgently.', 'warning']
          : ['Very high: immediate danger', 'Strongly linked with severe outcomes and large transfusion. Resuscitate, transfuse, and move quickly to definitive control of bleeding.', 'danger'];
    return { result: index, headline: band[0], interpretation: band[1], status: band[2] };
  },
  formula: 'Shock index = heart rate ÷ systolic BP\n\nNormal in pregnancy and after birth: 0.7 to 0.9\nAction threshold: 0.9\nHigh risk: 1.7',
  references: [
    'Nathan HL, El Ayadi A, Hezelgrave NL, et al. Shock index: an effective predictor of outcome in postpartum haemorrhage? BJOG. 2015;122(2):268-275.',
    'Nathan HL, Seed PT, Hezelgrave NL, et al. Shock index thresholds to predict adverse outcomes in maternal hemorrhage and sepsis: a prospective cohort study. Acta Obstet Gynecol Scand. 2019;98(9):1178-1186.',
  ],
  resultUnit: 'heart rate ÷ systolic',
};

export default obstetricShockIndexConfig;
