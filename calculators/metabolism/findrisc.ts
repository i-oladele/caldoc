import { scoreCalculator } from '@/calculators/score';

export const findriscConfig = scoreCalculator({
  id: 'findrisc',
  name: 'FINDRISC (Diabetes Risk)',
  description: '10-year risk of type 2 diabetes, without blood tests.',
  category: 'metabolism',
  items: [
    { id: 'age', label: 'Age', options: [['Under 45', 0], ['45 to 54', 2], ['55 to 64', 3], ['Over 64', 4]] },
    { id: 'bmi', label: 'BMI', options: [['Below 25 kg/m²', 0], ['25 to 30 kg/m²', 1], ['Above 30 kg/m²', 3]] },
    {
      id: 'waist',
      label: 'Waist',
      options: [['Men below 94 cm, women below 80 cm', 0], ['Men 94 to 102 cm, women 80 to 88 cm', 3], ['Men above 102 cm, women above 88 cm', 4]],
    },
    { id: 'activity', label: 'At least 30 minutes of activity a day', hint: 'At work or in free time.', options: [['Yes', 0], ['No', 2]] },
    { id: 'vegetables', label: 'Fruit or vegetables every day', options: [['Yes', 0], ['No', 1]] },
    { id: 'treatment', label: 'Has taken blood pressure medicine regularly', points: 2 },
    { id: 'glucose', label: 'Has ever had a high blood glucose', hint: 'At a check-up, in illness or in pregnancy.', points: 5 },
    {
      id: 'family',
      label: 'Family with diabetes',
      options: [['None', 0], ['Grandparent, aunt, uncle or cousin', 3], ['Parent, brother, sister or own child', 5]],
    },
  ],
  bands: [
    { min: 0, label: 'Low: about 1 in 100', detail: 'Keep up healthy habits and repeat every few years.', status: 'success' },
    { min: 7, label: 'Slightly raised: about 1 in 25', detail: 'Advise on diet, activity and weight.', status: 'success' },
    { min: 12, label: 'Moderate: about 1 in 6', detail: 'Advise on lifestyle, and check fasting glucose or HbA1c.', status: 'warning' },
    { min: 15, label: 'High: about 1 in 3', detail: 'Check fasting glucose, HbA1c or an oral glucose tolerance test, as diabetes may already be present.', status: 'danger' },
    { min: 21, label: 'Very high: about 1 in 2', detail: 'Test for diabetes now.', status: 'danger' },
  ],
  note: 'Developed in Finland. The risk figures may differ in Nigerian adults, but the score still picks out who to test first.',
  resultUnit: 'points (0-26)',
  references: [
    'Lindström J, Tuomilehto J. The diabetes risk score: a practical tool to predict type 2 diabetes risk. Diabetes Care. 2003;26(3):725-731.',
  ],
});

export default findriscConfig;
