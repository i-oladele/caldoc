import { CalculationStatus, CalculatorConfig, CalculatorValues } from '@/app/calculator/config/calculator';

const checkbox = (id: string, label: string) => ({
  id,
  type: 'checkbox' as const,
  label,
});

export const cha2ds2VascConfig: CalculatorConfig = {
  id: 'cha2ds2-vasc',
  name: 'CHA₂DS₂-VASc Score',
  description: 'Estimates stroke risk in atrial fibrillation to guide oral anticoagulation.',
  category: 'Cardiology',
  fields: [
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
      id: 'ageGroup',
      type: 'radio',
      label: 'Age',
      options: [
        { label: '<65 years', value: 'under65' },
        { label: '65–74 years', value: '65to74' },
        { label: '≥75 years', value: '75plus' }
      ]
    },
    checkbox('congestiveHF', 'Congestive heart failure or LV dysfunction'),
    checkbox('hypertension', 'Hypertension (or on treatment)'),
    checkbox('diabetes', 'Diabetes mellitus'),
    checkbox('strokeTIA', 'Prior stroke, TIA or thromboembolism'),
    checkbox('vascularDisease', 'Vascular disease (prior MI, peripheral artery disease or aortic plaque)')
  ],
  validate: (values: CalculatorValues) => {
    const errors: Record<string, string> = {};
    if (values.sex !== 'male' && values.sex !== 'female') {
      errors.sex = 'Please select sex';
    }
    if (!['under65', '65to74', '75plus'].includes(String(values.ageGroup ?? ''))) {
      errors.ageGroup = 'Please select an age group';
    }
    return Object.keys(errors).length > 0 ? errors : null;
  },
  calculate: (values: CalculatorValues) => {
    const female = values.sex === 'female';

    // CHA2DS2-VA: every item except sex (2024 ESC guideline)
    let va = 0;
    if (values.congestiveHF === true) va += 1;
    if (values.hypertension === true) va += 1;
    if (values.diabetes === true) va += 1;
    if (values.strokeTIA === true) va += 2;
    if (values.vascularDisease === true) va += 1;
    if (values.ageGroup === '65to74') va += 1;
    if (values.ageGroup === '75plus') va += 2;

    const score = va + (female ? 1 : 0);

    // Sex-specific thresholds (2020 ESC; 2023 ACC/AHA/ACCP/HRS): female sex is a risk
    // modifier, so a woman's score is compared with a man's score plus one.
    const nonSexScore = va;
    let level: string;
    let recommendation: string;
    let status: CalculationStatus;
    if (nonSexScore === 0) {
      level = 'Low risk';
      recommendation = 'Oral anticoagulation is not recommended for stroke prevention.';
      status = 'success';
    } else if (nonSexScore === 1) {
      level = 'Intermediate risk';
      recommendation = 'Oral anticoagulation should be considered, weighing bleeding risk and patient preference.';
      status = 'warning';
    } else {
      level = 'High risk';
      recommendation = 'Oral anticoagulation is recommended (a DOAC is preferred over warfarin in eligible patients).';
      status = 'danger';
    }

    return {
      result: score,
      status,
      interpretation:
        `CHA₂DS₂-VASc: ${score} (${level})\n` +
        `CHA₂DS₂-VA (without sex): ${va}\n\n` +
        `${recommendation}\n` +
        'Also assess bleeding risk and address modifiable bleeding risk factors.'
    };
  },
  formula: 'CHA₂DS₂-VASc:\n' +
    '• Congestive heart failure / LV dysfunction: +1\n' +
    '• Hypertension: +1\n' +
    '• Age ≥75 years: +2\n' +
    '• Diabetes mellitus: +1\n' +
    '• Stroke, TIA or thromboembolism: +2\n' +
    '• Vascular disease: +1\n' +
    '• Age 65–74 years: +1\n' +
    '• Sex category (female): +1\n\n' +
    'Interpretation (2020 ESC; 2023 ACC/AHA/ACCP/HRS):\n' +
    '• Men 0, women 1: low risk, anticoagulation not recommended\n' +
    '• Men 1, women 2: anticoagulation should be considered\n' +
    '• Men ≥2, women ≥3: anticoagulation recommended\n\n' +
    'The 2024 ESC guideline uses CHA₂DS₂-VA, which drops the sex item and applies the same thresholds to everyone: 0 not recommended, 1 consider, ≥2 recommended. Both scores are shown.',
  references: [
    'Lip GY, Nieuwlaat R, Pisters R, Lane DA, Crijns HJ. Refining clinical risk stratification for predicting stroke and thromboembolism in atrial fibrillation using a novel risk factor-based approach: the Euro Heart Survey on atrial fibrillation. Chest. 2010;137(2):263-272.',
    'Hindricks G, Potpara T, Dagres N, et al. 2020 ESC Guidelines for the diagnosis and management of atrial fibrillation developed in collaboration with the European Association for Cardio-Thoracic Surgery (EACTS). Eur Heart J. 2021;42(5):373-498.',
    'Joglar JA, Chung MK, Armbruster AL, et al. 2023 ACC/AHA/ACCP/HRS Guideline for the Diagnosis and Management of Atrial Fibrillation. Circulation. 2024;149(1):e1-e156.',
    'Van Gelder IC, Rienstra M, Bunting KV, et al. 2024 ESC Guidelines for the management of atrial fibrillation developed in collaboration with the European Association for Cardio-Thoracic Surgery (EACTS). Eur Heart J. 2024;45(36):3314-3414.'
  ],
  resultUnit: 'points'
};

export default cha2ds2VascConfig;
