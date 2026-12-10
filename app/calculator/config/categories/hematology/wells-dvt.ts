import { CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

/** Clinical model for deep-vein thrombosis (Wells et al., N Engl J Med 2003, table 1). */
export const WELLS_DVT_CRITERIA = [
  { id: 'activeCancer', points: 1, label: 'Active cancer (treatment within the previous 6 months, or palliative)' },
  { id: 'immobilisation', points: 1, label: 'Paralysis, paresis or recent plaster immobilisation of a lower limb' },
  { id: 'bedridden', points: 1, label: 'Recently bedridden for 3 days or more, or major surgery within 12 weeks requiring general or regional anaesthesia' },
  { id: 'tenderness', points: 1, label: 'Localised tenderness along the distribution of the deep venous system' },
  { id: 'legSwollen', points: 1, label: 'Entire leg swollen' },
  { id: 'calfSwelling', points: 1, label: 'Calf swelling at least 3 cm larger than the other side (measured 10 cm below the tibial tuberosity)' },
  { id: 'pittingOedema', points: 1, label: 'Pitting oedema confined to the symptomatic leg' },
  { id: 'collateralVeins', points: 1, label: 'Collateral superficial veins (non-varicose)' },
  { id: 'previousDvt', points: 1, label: 'Previously documented DVT' },
  { id: 'alternativeDiagnosis', points: -2, label: 'An alternative diagnosis is at least as likely as DVT' },
] as const;

export const wellsDvtConfig: CalculatorConfig = {
  id: 'wells-dvt',
  name: 'Wells Score for DVT',
  description: 'Estimates the clinical probability of deep-vein thrombosis to guide D-dimer testing and ultrasound.',
  category: 'Hematology',
  fields: WELLS_DVT_CRITERIA.map(c => ({
    id: c.id,
    type: 'checkbox' as const,
    label: `${c.label} (${c.points > 0 ? '+' : ''}${c.points})`
  })),
  validate: () => null,
  calculate: (values: CalculatorValues) => {
    const score = WELLS_DVT_CRITERIA.reduce((sum, c) => (values[c.id] === true ? sum + c.points : sum), 0);
    const likely = score >= 2;

    return {
      result: score,
      status: likely ? 'danger' : 'success',
      interpretation: likely
        ? `Wells score ${score}: DVT likely (2 or more).\nOffer a proximal leg vein ultrasound. If ultrasound is negative, a D-dimer helps decide whether to repeat the scan.`
        : `Wells score ${score}: DVT unlikely (1 or less).\nOffer a D-dimer test. A negative D-dimer makes DVT unlikely; if positive, offer a proximal leg vein ultrasound.`
    };
  },
  formula: 'One point each:\n' +
    '• Active cancer\n' +
    '• Paralysis, paresis or recent plaster immobilisation of a lower limb\n' +
    '• Bedridden ≥3 days, or major surgery within 12 weeks\n' +
    '• Localised tenderness along the deep venous system\n' +
    '• Entire leg swollen\n' +
    '• Calf swelling ≥3 cm compared with the other leg\n' +
    '• Pitting oedema confined to the symptomatic leg\n' +
    '• Collateral superficial (non-varicose) veins\n' +
    '• Previously documented DVT\n' +
    'Minus 2: an alternative diagnosis is at least as likely as DVT\n\n' +
    'Two-level interpretation: ≥2 DVT likely; ≤1 DVT unlikely.',
  references: [
    'Wells PS, Anderson DR, Rodger M, et al. Evaluation of D-dimer in the diagnosis of suspected deep-vein thrombosis. N Engl J Med. 2003;349(13):1227-1235.',
    'National Institute for Health and Care Excellence. Venous thromboembolic diseases: diagnosis, management and thrombophilia testing (NG158). 2020, updated 2023.'
  ],
  resultUnit: 'points'
};

export default wellsDvtConfig;
