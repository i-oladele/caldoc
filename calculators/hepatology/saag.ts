import { measured, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';
import { ALBUMIN } from '@/calculators/units';

export const saagConfig: CalculatorConfig = {
  id: 'saag',
  name: 'SAAG (Ascites)',
  description: 'Serum-ascites albumin gradient: is ascites due to portal hypertension?',
  category: 'hepatology',
  fields: [
    measured('serum', 'Serum albumin', ALBUMIN, 0.5, 7),
    measured('ascites', 'Ascitic fluid albumin', ALBUMIN, 0, 7, { hint: 'Both samples taken on the same day.' }),
  ],
  validate: v => (num(v, 'ascites') > num(v, 'serum') ? { ascites: 'Ascitic albumin is higher than serum albumin. Check the values are not swapped.' } : null),
  calculate: v => {
    const gradient = round(num(v, 'serum') - num(v, 'ascites'), 2);
    const high = gradient >= 1.1;
    return {
      result: gradient,
      headline: high ? 'High gradient: portal hypertension' : 'Low gradient: not portal hypertension',
      interpretation:
        (high
          ? 'Think of cirrhosis, alcoholic hepatitis, heart failure, constrictive pericarditis, Budd-Chiari syndrome, large liver metastases and schistosomiasis.\n\nAscitic protein above 2.5 g/dL (25 g/L) points to a heart or hepatic vein cause rather than cirrhosis.'
          : 'Think of tuberculous peritonitis, peritoneal cancer, pancreatitis, nephrotic syndrome and bowel perforation. TB is common: send fluid for cell count, protein, ADA and a rapid molecular test.') +
        '\n\nCount the neutrophils in every new ascites: 250/µL or more means bacterial peritonitis.',
    };
  },
  formula: 'SAAG = serum albumin − ascitic fluid albumin (g/dL)\n\n1.1 g/dL (11 g/L) or more: portal hypertension',
  references: [
    'Runyon BA, Montano AA, Akriviadis EA, et al. The serum-ascites albumin gradient is superior to the exudate-transudate concept in the differential diagnosis of ascites. Ann Intern Med. 1992;117(3):215-220.',
  ],
  resultUnit: 'g/dL',
};

export default saagConfig;
