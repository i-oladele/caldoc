import { number, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const apriConfig: CalculatorConfig = {
  id: 'apri',
  name: 'APRI (Liver Fibrosis)',
  description: 'AST to platelet ratio, used in chronic hepatitis B and C.',
  category: 'hepatology',
  fields: [
    number('ast', 'AST', 1, 10000, 'U/L'),
    number('limit', 'Upper limit of normal for AST', 10, 100, 'U/L', { hint: 'From your laboratory; often 40.', defaultValue: '40' }),
    number('platelets', 'Platelets', 1, 2000, '× 10⁹/L'),
  ],
  calculate: v => {
    const apri = round(((num(v, 'ast') / num(v, 'limit')) * 100) / num(v, 'platelets'), 2);
    const band: [string, string, CalculationStatus] =
      apri > 1
        ? ['Cirrhosis likely', 'WHO (2024) takes APRI above 1 as evidence of cirrhosis in adults with hepatitis B: treat, and screen for varices and liver cancer.', 'danger']
        : apri > 0.5
          ? ['Significant fibrosis likely', 'WHO (2024) advises antiviral treatment in adults with chronic hepatitis B and APRI above 0.5, whatever the HBV DNA or ALT.', 'warning']
          : ['Significant fibrosis less likely', 'Does not exclude fibrosis. Other reasons to treat hepatitis B still apply: HBV DNA and ALT, coinfection, family history, other illness.', 'success'];
    return {
      result: apri,
      headline: band[0],
      interpretation: `${band[1]}\n\nAcute hepatitis raises AST, and malaria, HIV and an enlarged spleen lower platelets: all raise the score without fibrosis. Older cut-offs for cirrhosis are higher (2.0). Confirm with elastography if you can.`,
      status: band[2],
    };
  },
  formula: 'APRI = (AST ÷ upper limit of normal) × 100 ÷ platelets (× 10⁹/L)',
  references: [
    'Wai CT, Greenson JK, Fontana RJ, et al. A simple noninvasive index can predict both significant fibrosis and cirrhosis in patients with chronic hepatitis C. Hepatology. 2003;38(2):518-526.',
    'World Health Organization. Guidelines for the prevention, diagnosis, care and treatment for people with chronic hepatitis B infection. Geneva: WHO; 2024.',
  ],
  resultUnit: 'index',
};

export default apriConfig;
