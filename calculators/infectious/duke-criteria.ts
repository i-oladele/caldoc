import { check } from '@/calculators/fields';
import type { CalculatorConfig } from '@/calculators/types';

const MAJOR = [
  check('bloodCultures', 'Blood cultures positive for a typical organism', 'Typical organism in 2 separate cultures, persistently positive cultures, or one positive culture (or IgG titre > 1:800) for Coxiella burnetii.'),
  check('endocardial', 'Endocardial involvement', 'Vegetation, abscess or new dehiscence of a prosthetic valve on echo, or new valvular regurgitation.'),
];
const MINOR = [
  check('predisposition', 'Predisposing heart condition or injecting drug use'),
  check('fever', 'Temperature 38 °C or above'),
  check('vascular', 'Vascular phenomena', 'Arterial emboli, septic pulmonary infarcts, mycotic aneurysm, intracranial haemorrhage, conjunctival haemorrhages, Janeway lesions.'),
  check('immunological', 'Immunological phenomena', 'Glomerulonephritis, Osler nodes, Roth spots, rheumatoid factor.'),
  check('microbiological', 'Other microbiological evidence', 'A positive culture that does not meet the major criterion, or serology of active infection.'),
];

export const dukeCriteriaConfig: CalculatorConfig = {
  id: 'duke-criteria',
  name: 'Modified Duke Criteria',
  description: 'Diagnosis of infective endocarditis.',
  category: 'infectious',
  fields: [...MAJOR, ...MINOR],
  calculate: v => {
    const majors = MAJOR.filter(field => v[field.id] === true).length;
    const minors = MINOR.filter(field => v[field.id] === true).length;
    const definite = majors === 2 || (majors === 1 && minors >= 3) || minors === 5;
    const possible = (majors === 1 && minors >= 1) || minors >= 3;
    return {
      result: majors,
      headline: definite ? 'Definite endocarditis' : possible ? 'Possible endocarditis' : 'Criteria not met',
      interpretation:
        `${majors} major and ${minors} minor criteria.\n\n` +
        (definite
          ? 'Start treatment for endocarditis and involve cardiology. Look for heart failure, abscess and emboli.'
          : possible
            ? 'Repeat blood cultures and echocardiography (transoesophageal if available), and keep endocarditis under review.'
            : 'Endocarditis is less likely, but antibiotics given before blood cultures can hide it. Repeat the assessment if suspicion remains.'),
      status: definite ? 'danger' : possible ? 'warning' : 'success',
    };
  },
  formula:
    `Major:\n${MAJOR.map(field => `• ${field.label}`).join('\n')}\n\nMinor:\n${MINOR.map(field => `• ${field.label}`).join('\n')}\n\n` +
    'Definite: 2 major, or 1 major + 3 minor, or 5 minor\nPossible: 1 major + 1 minor, or 3 minor',
  references: [
    'Li JS, Sexton DJ, Mick N, et al. Proposed modifications to the Duke criteria for the diagnosis of infective endocarditis. Clin Infect Dis. 2000;30(4):633-638.',
  ],
  resultUnit: 'major criteria',
};

export default dukeCriteriaConfig;
