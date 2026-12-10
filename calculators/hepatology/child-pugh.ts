import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { ALBUMIN, BILIRUBIN, asEntered } from '@/calculators/units';
import { num } from '@/calculators/form';

export const childPughConfig: CalculatorConfig = {
  id: 'child-pugh',
  name: 'Liver Function Score (Child-Pugh)',
  description: 'Predicts prognosis in liver cirrhosis patients.',
  category: 'hepatology',
  resultUnit: 'Class (A/B/C)',
  fields: [
    {
      id: 'bilirubin',
      label: 'Bilirubin',
      min: 0.1,
      max: 50,
      units: BILIRUBIN,
      type: 'number',
      placeholder: 'Enter bilirubin level',
    },
    {
      id: 'albumin',
      label: 'Albumin',
      min: 0.5,
      max: 7,
      units: ALBUMIN,
      type: 'number',
      placeholder: 'Enter albumin level',
    },
    {
      id: 'inr',
      min: 0.5,
      max: 15,
      type: 'number',
      label: 'INR',
      placeholder: 'Enter INR',
    },
    {
      id: 'ascites',
      type: 'select',
      label: 'Ascites',
      options: [
        { value: 'none', label: 'None' },
        { value: 'mild', label: 'Mild' },
        { value: 'moderate', label: 'Moderate to Severe' },
      ],
    },
    {
      id: 'encephalopathy',
      type: 'select',
      label: 'Hepatic Encephalopathy',
      options: [
        { value: 'none', label: 'None' },
        { value: 'grade1-2', label: 'Grade 1-2' },
        { value: 'grade3-4', label: 'Grade 3-4' },
      ],
    }
  ],
  calculate: (values: CalculatorValues) => {
    let score = 0;
    
    // Bilirubin: <2, 2–3, >3 mg/dL, or the published SI bands <34, 34–50, >50 µmol/L
    const bilirubin = asEntered(values, 'bilirubin', BILIRUBIN);
    const [low, high] = bilirubin.unit === 'umol/L' ? [34, 50] : [2, 3];
    if (bilirubin.value < low) score += 1;
    else if (bilirubin.value <= high) score += 2;
    else score += 3;
    
    // Albumin scoring
    const albumin = num(values, 'albumin');
    if (albumin > 3.5) score += 1;
    else if (albumin >= 2.8 && albumin <= 3.5) score += 2;
    else score += 3;
    
    // INR scoring
    const inr = num(values, 'inr');
    if (inr < 1.7) score += 1;
    else if (inr >= 1.7 && inr <= 2.3) score += 2;
    else score += 3;
    
    // Ascites scoring
    if (values.ascites === 'mild') score += 2;
    else if (values.ascites === 'moderate') score += 3;
    else score += 1;
    
    // Encephalopathy scoring
    if (values.encephalopathy === 'grade1-2') score += 2;
    else if (values.encephalopathy === 'grade3-4') score += 3;
    else score += 1;
    
    // Determine class
    let classification = '';
    if (score <= 6) classification = 'A';
    else if (score <= 9) classification = 'B';
    else classification = 'C';
    
    return {
      result: score,  // Return the numeric score as the result
      interpretation: `Child-Pugh Class ${classification} (Score: ${score}/15). ${getInterpretation(classification)}`
    };
  },
  formula: 'Child-Pugh Score = Sum of points from 5 parameters\n\n' +
           'Parameters:\n' +
           '• Bilirubin: <2 mg/dL (<34 µmol/L)=1, 2-3 mg/dL (34-50 µmol/L)=2, >3 mg/dL (>50 µmol/L)=3\n' +
           '• Albumin: >3.5 g/dL (>35 g/L)=1, 2.8-3.5 g/dL (28-35 g/L)=2, <2.8 g/dL (<28 g/L)=3\n' +
           '• INR: <1.7=1, 1.7-2.3=2, >2.3=3\n' +
           '• Ascites: None=1, Mild=2, Moderate-Severe=3\n' +
           '• Encephalopathy: None=1, Grade 1-2=2, Grade 3-4=3\n\n' +
           'Classification:\n' +
           '• Class A: 5-6 points (1-year survival ~100%)\n' +
           '• Class B: 7-9 points (1-year survival ~80%)\n' +
           '• Class C: 10-15 points (1-year survival ~45%)',
  references: [
    'Pugh RN, Murray-Lyon IM, Dawson JL, et al. Transection of the oesophagus for bleeding oesophageal varices. Br J Surg. 1973;60(8):646-649.',
    'Child CG, Turcotte JG. Surgery and portal hypertension. Major Probl Clin Surg. 1964;1:1-85.'
  ]
};

function getInterpretation(classification: string): string {
  switch(classification) {
    case 'A':
      return 'Well-compensated disease';
    case 'B':
      return 'Significant functional compromise';
    case 'C':
      return 'Decompensated disease';
    default:
      return 'Unable to determine';
  }
}
