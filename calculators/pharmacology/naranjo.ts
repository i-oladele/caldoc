import { CalculationStatus, CalculatorConfig, CalculatorValues, InputField } from '@/calculators/types';

type Answer = 'yes' | 'no' | 'unknown';

interface NaranjoQuestion {
  id: string;
  text: string;
  yes: number;
  no: number;
}

/** The ten questions of the Naranjo scale with their published scores ("Do not know" always scores 0). */
export const NARANJO_QUESTIONS: NaranjoQuestion[] = [
  { id: 'q1', text: 'Are there previous conclusive reports on this reaction?', yes: 1, no: 0 },
  { id: 'q2', text: 'Did the adverse event appear after the suspected drug was administered?', yes: 2, no: -1 },
  { id: 'q3', text: 'Did the adverse reaction improve when the drug was discontinued or a specific antagonist was administered?', yes: 1, no: 0 },
  { id: 'q4', text: 'Did the adverse reaction reappear when the drug was readministered?', yes: 2, no: -1 },
  { id: 'q5', text: 'Are there alternative causes (other than the drug) that could on their own have caused the reaction?', yes: -1, no: 2 },
  { id: 'q6', text: 'Did the reaction reappear when a placebo was given?', yes: -1, no: 1 },
  { id: 'q7', text: 'Was the drug detected in the blood (or other fluids) in concentrations known to be toxic?', yes: 1, no: 0 },
  { id: 'q8', text: 'Was the reaction more severe when the dose was increased, or less severe when the dose was decreased?', yes: 1, no: 0 },
  { id: 'q9', text: 'Did the patient have a similar reaction to the same or similar drugs in any previous exposure?', yes: 1, no: 0 },
  { id: 'q10', text: 'Was the adverse event confirmed by any objective evidence?', yes: 1, no: 0 },
];

const answerOf = (value: CalculatorValues[string]): Answer =>
  value === 'yes' || value === 'no' ? value : 'unknown';

const fields: InputField[] = NARANJO_QUESTIONS.map((q, index) => ({
  id: q.id,
  type: 'radio',
  label: `${index + 1}. ${q.text}`,
  // Unanswered questions count as "Do not know" (0 points), and the result says how many were left blank.
  required: false,
  options: [
    { label: `Yes (${q.yes > 0 ? '+' : ''}${q.yes})`, value: 'yes' },
    { label: `No (${q.no > 0 ? '+' : ''}${q.no})`, value: 'no' },
    { label: 'Do not know (0)', value: 'unknown' }
  ]
}));

export const naranjoConfig: CalculatorConfig = {
  id: 'naranjo',
  name: 'Naranjo ADR Probability Scale',
  description: 'Estimates how likely it is that an adverse event was caused by a drug rather than other factors.',
  category: 'pharmacology',
  fields,
  validate: () => null,
  calculate: (values: CalculatorValues) => {
    let score = 0;
    let unanswered = 0;
    for (const q of NARANJO_QUESTIONS) {
      const answer = answerOf(values[q.id]);
      if (values[q.id] === undefined || values[q.id] === '') unanswered += 1;
      if (answer === 'yes') score += q.yes;
      if (answer === 'no') score += q.no;
    }

    let category: string;
    let status: CalculationStatus;
    if (score >= 9) {
      category = 'Definite adverse drug reaction (≥9)';
      status = 'danger';
    } else if (score >= 5) {
      category = 'Probable adverse drug reaction (5–8)';
      status = 'danger';
    } else if (score >= 1) {
      category = 'Possible adverse drug reaction (1–4)';
      status = 'warning';
    } else {
      category = 'Doubtful adverse drug reaction (≤0)';
      status = 'success';
    }

    const lines = [`Naranjo score: ${score}`, category];
    if (unanswered > 0) {
      lines.push('', `${unanswered} question${unanswered === 1 ? ' was' : 's were'} left blank and scored as "Do not know" (0).`);
    }

    return { result: score, status, interpretation: lines.join('\n') };
  },
  formula: 'Each question is answered Yes, No or Do not know ("Do not know" scores 0):\n' +
           '1. Previous conclusive reports: Yes +1, No 0\n' +
           '2. Event appeared after the drug was given: Yes +2, No −1\n' +
           '3. Improved when the drug was stopped or an antagonist given: Yes +1, No 0\n' +
           '4. Reappeared when the drug was readministered: Yes +2, No −1\n' +
           '5. Alternative causes could have caused the reaction: Yes −1, No +2\n' +
           '6. Reappeared with placebo: Yes −1, No +1\n' +
           '7. Drug detected in toxic concentrations: Yes +1, No 0\n' +
           '8. Dose-response relationship: Yes +1, No 0\n' +
           '9. Similar reaction on previous exposure: Yes +1, No 0\n' +
           '10. Confirmed by objective evidence: Yes +1, No 0\n\n' +
           'Total score −4 to 13: ≥9 definite, 5–8 probable, 1–4 possible, ≤0 doubtful.',
  references: [
    'Naranjo CA, Busto U, Sellers EM, et al. A method for estimating the probability of adverse drug reactions. Clin Pharmacol Ther. 1981;30(2):239-245.'
  ],
  resultUnit: 'points'
};

export default naranjoConfig;
