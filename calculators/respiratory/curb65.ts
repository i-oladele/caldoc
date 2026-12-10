import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { BUN, asEntered } from '@/calculators/units';
import { num } from '@/calculators/form';

/** Urea >7 mmol/L (the original criterion), or BUN >19 mg/dL where BUN is reported. */
const ureaCriterion = (values: CalculatorValues) => {
  const { value, unit } = asEntered(values, 'urea', BUN);
  return unit === 'mmol/L' ? value > 7 : value > 19;
};

const curb65Config: CalculatorConfig = {
  id: 'curb65',
  name: 'CURB-65 Score',
  description: 'Assesses severity and need for hospitalization in community-acquired pneumonia.',
  category: 'respiratory',
  fields: [
    // Confusion
    {
      id: 'confusion',
      type: 'checkbox',
      label: 'Confusion (new disorientation to person/place/time)',
      placeholder: '',
      unit: '',
      keyboardType: 'default'
    },
    // Urea
    {
      id: 'urea',
      label: 'Urea / BUN',
      min: 0.5,
      max: 300,
      units: BUN,
      type: 'number',
      placeholder: 'Enter BUN (mg/dL)',
      keyboardType: 'decimal-pad',
    },
    // Respiratory rate
    {
      id: 'respiratoryRate',
      min: 4,
      max: 80,
      type: 'number',
      label: 'Respiratory Rate',
      placeholder: 'Enter breaths/min',
      unit: '/min',
      keyboardType: 'number-pad',
    },
    // Blood pressure
    {
      id: 'systolicBP',
      min: 30,
      max: 300,
      type: 'number',
      label: 'Systolic BP',
      placeholder: 'Enter SBP (mmHg)',
      unit: 'mmHg',
      keyboardType: 'number-pad',
    },
    {
      id: 'diastolicBP',
      min: 10,
      max: 200,
      type: 'number',
      label: 'Diastolic BP',
      placeholder: 'Enter DBP (mmHg)',
      unit: 'mmHg',
      keyboardType: 'number-pad',
    },
    // Age
    {
      id: 'age',
      min: 18,
      max: 120,
      type: 'number',
      label: 'Age',
      placeholder: 'Enter age (years)',
      unit: 'years',
    }
  ],
  validate: (values: CalculatorValues) =>
    num(values, 'diastolicBP') >= num(values, 'systolicBP') ? { diastolicBP: 'Diastolic BP must be lower than systolic BP.' } : null,
  calculate: (values: CalculatorValues) => {
    // Calculate score (1 point for each)
    const confusion = values.confusion ? 1 : 0;
      const urea = ureaCriterion(values) ? 1 : 0;
      const respiratoryRate = num(values, 'respiratoryRate') >= 30 ? 1 : 0;
      const bloodPressure = (num(values, 'systolicBP') < 90 || 
                           num(values, 'diastolicBP') <= 60) ? 1 : 0;
      const age = num(values, 'age') >= 65 ? 1 : 0;
  
      const score = confusion + urea + respiratoryRate + bloodPressure + age;
  
      // Determine mortality risk and management
      let mortalityRisk = '';
      let management = '';
      let location = '';
      
      if (score === 0) {
        mortalityRisk = '0.6% 30-day mortality';
        management = 'Consider outpatient treatment';
        location = 'Outpatient';
      } else if (score === 1) {
        mortalityRisk = '3% 30-day mortality';
        management = 'Consider hospital-supervised treatment or short inpatient stay';
        location = 'Hospitalization/Short Stay';
      } else if (score === 2) {
        mortalityRisk = '13% 30-day mortality';
        management = 'Hospitalize for inpatient care';
        location = 'Inpatient Ward';
      } else if (score >= 3) {
        mortalityRisk = '17-40% 30-day mortality';
        management = 'Consider ICU admission';
        location = 'ICU Consideration';
      }
  
      // Additional clinical notes
      const notes = [
        '• Consider comorbidities (e.g., COPD, CHF, DM) which may warrant admission with lower scores.',
        '• Consider social factors (e.g., ability to take oral medications, follow-up).',
        '• In patients with score 0-1, consider pneumonia severity index (PSI) for further risk stratification if needed.',
        '• Always consider clinical judgment over score alone.'
      ].join('\n');
  
      // Determine status based on score
      let status: 'success' | 'warning' | 'danger';
      if (score <= 1) {
        status = 'success'; // Green for low risk
      } else if (score === 2) {
        status = 'warning'; // Yellow for moderate risk
      } else {
        status = 'danger';  // Red for high risk
      }

      return {
        result: score,
        status,
        interpretation: `CURB-65 Score: ${score}/5\n` +
                       `Mortality Risk: ${mortalityRisk}\n` +
                       `Recommended Management: ${management}\n` +
                       `Suggested Location: ${location}\n\n` +
                       `Component Scores:\n` +
                       `• Confusion: ${confusion}\n` +
                       `• Urea >19 mg/dL: ${urea}\n` +
                       `• RR ≥30/min: ${respiratoryRate}\n` +
                       `• BP <90/60 mmHg: ${bloodPressure}\n` +
                       `• Age ≥65: ${age}\n\n` +
                       `Clinical Notes:\n${notes}`
      };
  },
  formula: 'CURB-65 Score Components (1 point each):\n\n' +
           '• C: New onset Confusion (abbreviated mental test score ≤8/10 or new disorientation in person/place/time)\n' +
           '• U: Blood Urea Nitrogen >19 mg/dL (7 mmol/L)\n' +
           '• R: Respiratory rate ≥30 breaths/min\n' +
           '• B: Blood pressure (SBP <90 mmHg or DBP ≤60 mmHg)\n' +
           '• 65: Age ≥65 years\n\n' +
           'Scoring and Mortality Risk:\n' +
           '• 0: 0.6% mortality - Consider outpatient treatment\n' +
           '• 1: 3% mortality - Consider hospital-supervised treatment\n' +
           '• 2: 13% mortality - Hospitalize\n' +
           '• 3-5: 17-40% mortality - Consider ICU admission',
  references: [
    'Lim WS, van der Eerden MM, Laing R, et al. Defining community acquired pneumonia severity on presentation to hospital: an international derivation and validation study. Thorax. 2003;58(5):377-382.',
    'Fine MJ, Auble TE, Yealy DM, et al. A prediction rule to identify low-risk patients with community-acquired pneumonia. N Engl J Med. 1997;336(4):243-250.',
    'Mandell LA, Wunderink RG, Anzueto A, et al. Infectious Diseases Society of America/American Thoracic Society consensus guidelines on the management of community-acquired pneumonia in adults. Clin Infect Dis. 2007;44 Suppl 2:S27-S72.'
  ],
  resultUnit: 'points (0-5)'
};

// Export as both named and default export
export { curb65Config };
export default curb65Config;
