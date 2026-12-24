import { number, choice } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

/** Points for a reading: the first [upper limit, points] the value does not exceed. */
const band = (value: number, limits: [number, number][]) => limits.find(([limit]) => value <= limit)![1];

export const news2Config: CalculatorConfig = {
  id: 'news2',
  name: 'NEWS2 (Early Warning Score)',
  description: 'Detects adults who are getting worse, from routine observations.',
  category: 'critical-care',
  fields: [
    number('respiratoryRate', 'Respiratory rate', 0, 80, '/min'),
    choice('scale', 'Oxygen saturation target', [['Usual (scale 1)', '1'], ['88 to 92% (scale 2)', '2']], {
      hint: 'Scale 2 only for confirmed hypercapnic respiratory failure, such as in COPD.',
      defaultValue: '1',
    }),
    number('spo2', 'SpO₂', 40, 100, '%'),
    choice('air', 'Breathing', [['Air', 'air'], ['Oxygen', 'oxygen']]),
    number('systolic', 'Systolic BP', 30, 300, 'mmHg'),
    number('pulse', 'Pulse', 10, 250, '/min'),
    choice('consciousness', 'Consciousness', [['Alert', 'alert'], ['Confused (new), or responds only to voice or pain, or unresponsive', 'cvpu']]),
    number('temperature', 'Temperature', 25, 44, '°C'),
  ],
  calculate: v => {
    const spo2 = num(v, 'spo2');
    const oxygen = v.air === 'oxygen';
    const parts: [string, number][] = [
      ['Respiratory rate', band(num(v, 'respiratoryRate'), [[8, 3], [11, 1], [20, 0], [24, 2], [Infinity, 3]])],
      [
        'SpO₂',
        v.scale === '1'
          ? band(spo2, [[91, 3], [93, 2], [95, 1], [Infinity, 0]])
          : band(spo2, [[83, 3], [85, 2], [87, 1], [92, 0], [94, oxygen ? 1 : 0], [96, oxygen ? 2 : 0], [Infinity, oxygen ? 3 : 0]]),
      ],
      ['Oxygen given', oxygen ? 2 : 0],
      ['Systolic BP', band(num(v, 'systolic'), [[90, 3], [100, 2], [110, 1], [219, 0], [Infinity, 3]])],
      ['Pulse', band(num(v, 'pulse'), [[40, 3], [50, 1], [90, 0], [110, 1], [130, 2], [Infinity, 3]])],
      ['Consciousness', v.consciousness === 'alert' ? 0 : 3],
      ['Temperature', band(num(v, 'temperature'), [[35, 3], [36, 1], [38, 0], [39, 1], [Infinity, 2]])],
    ];
    const total = parts.reduce((sum, [, points]) => sum + points, 0);
    const single = parts.some(([, points]) => points === 3);
    const [headline, advice, status]: [string, string, CalculationStatus] =
      total >= 7
        ? ['High risk: emergency response', 'Immediate assessment by a team with critical care skills. Monitor continuously and consider intensive care.', 'danger']
        : total >= 5
          ? ['Medium risk: urgent response', 'Urgent assessment by a doctor. Observe at least hourly. Think of sepsis.', 'warning']
          : single
            ? ['Low to medium risk: one reading scores 3', 'Urgent ward review by a doctor. Observe at least hourly.', 'warning']
            : ['Low risk', total === 0 ? 'Observe at least every 12 hours.' : 'Observe at least every 4 to 6 hours, with a nurse’s assessment.', 'success'];
    const scored = parts.filter(([, points]) => points > 0).map(([label, points]) => `• ${label}: ${points}`);
    return {
      result: total,
      headline,
      interpretation: `${advice}\n\n${scored.length > 0 ? `Points:\n${scored.join('\n')}\n\n` : ''}Not for children under 16 or in pregnancy.`,
      status,
    };
  },
  formula:
    'Points for each reading:\n• Respiratory rate: ≤ 8 (3), 9 to 11 (1), 12 to 20 (0), 21 to 24 (2), ≥ 25 (3)\n• SpO₂, scale 1: ≤ 91 (3), 92 to 93 (2), 94 to 95 (1), ≥ 96 (0)\n• SpO₂, scale 2: ≤ 83 (3), 84 to 85 (2), 86 to 87 (1), 88 to 92 or on air (0); on oxygen 93 to 94 (1), 95 to 96 (2), ≥ 97 (3)\n• On oxygen (2)\n• Systolic BP: ≤ 90 (3), 91 to 100 (2), 101 to 110 (1), 111 to 219 (0), ≥ 220 (3)\n• Pulse: ≤ 40 (3), 41 to 50 (1), 51 to 90 (0), 91 to 110 (1), 111 to 130 (2), ≥ 131 (3)\n• Not alert, or newly confused (3)\n• Temperature: ≤ 35.0 (3), 35.1 to 36.0 (1), 36.1 to 38.0 (0), 38.1 to 39.0 (1), ≥ 39.1 (2)',
  references: [
    'Royal College of Physicians. National Early Warning Score (NEWS) 2: standardising the assessment of acute-illness severity in the NHS. London: RCP; 2017.',
  ],
  resultUnit: 'points (0-20)',
};

export default news2Config;
