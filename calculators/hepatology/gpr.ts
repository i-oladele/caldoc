import { number, round } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculationStatus, CalculatorConfig } from '@/calculators/types';

export const gprConfig: CalculatorConfig = {
  id: 'gpr',
  name: 'GPR (Hepatitis B Fibrosis)',
  description: 'GGT to platelet ratio, developed in West Africa for chronic hepatitis B.',
  category: 'hepatology',
  fields: [
    number('ggt', 'GGT', 1, 5000, 'U/L'),
    number('limit', 'Upper limit of normal for GGT', 10, 150, 'U/L', { hint: 'From your laboratory.' }),
    number('platelets', 'Platelets', 1, 2000, '× 10⁹/L'),
  ],
  calculate: v => {
    const gpr = round(((num(v, 'ggt') / num(v, 'limit')) * 100) / num(v, 'platelets'), 2);
    const band: [string, CalculationStatus] =
      gpr > 0.56 ? ['Cirrhosis likely', 'danger'] : gpr > 0.32 ? ['Significant fibrosis likely', 'warning'] : ['Significant fibrosis less likely', 'success'];
    return {
      result: gpr,
      headline: band[0],
      interpretation:
        'In the original study in The Gambia and Senegal this did better than APRI and FIB-4. Results have been mixed elsewhere, so confirm with elastography if you can.\n\n' +
        'Alcohol, bile duct obstruction and enzyme-inducing medicines (such as rifampicin and efavirenz) raise GGT without fibrosis.',
      status: band[1],
    };
  },
  formula: 'GPR = (GGT ÷ upper limit of normal) × 100 ÷ platelets (× 10⁹/L)\n\nAbove 0.32: significant fibrosis (F2 or more)\nAbove 0.56: cirrhosis (F4)',
  references: [
    'Lemoine M, Shimakawa Y, Nayagam S, et al. The gamma-glutamyl transpeptidase to platelet ratio (GPR) predicts significant liver fibrosis and cirrhosis in patients with chronic HBV infection in West Africa. Gut. 2016;65(8):1369-1376.',
    'Desalegn H, Aberra H, Berhe N, et al. Are non-invasive fibrosis markers for chronic hepatitis B reliable in sub-Saharan Africa? Liver Int. 2017;37(10):1461-1467.',
  ],
  resultUnit: 'ratio',
};

export default gprConfig;
