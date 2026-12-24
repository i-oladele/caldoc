import { weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const maintenanceFluidsConfig: CalculatorConfig = {
  id: 'maintenance-fluids',
  name: 'Maintenance Fluids (Holliday-Segar)',
  description: 'Daily and hourly maintenance fluid for children by weight.',
  category: 'pediatrics',
  fields: [weightKg(3, 100, { hint: 'For children over 28 days old.' })],
  calculate: v => {
    const weight = num(v, 'weight');
    const daily = weight <= 10 ? weight * 100 : weight <= 20 ? 1000 + (weight - 10) * 50 : 1500 + (weight - 20) * 20;
    return {
      result: Math.round(daily),
      headline: `${show(daily)} mL a day = ${show(daily / 24)} mL an hour`,
      interpretation:
        'Add any deficit and ongoing losses separately.\n\n' +
        '• For IV maintenance use an isotonic fluid with glucose (such as 0.9% saline or Ringer’s lactate with 5% glucose). Hypotonic fluids can cause dangerous hyponatraemia.\n' +
        '• Give less (about 50 to 80%) in meningitis, pneumonia, head injury and other illnesses with raised ADH, and in heart or kidney failure.\n' +
        '• Check electrolytes and glucose at least daily.' +
        (daily > 2500 ? '\n• Few patients need more than 2 to 2.5 litres a day.' : ''),
    };
  },
  formula: 'Per day:\n• First 10 kg: 100 mL/kg\n• Next 10 kg: 50 mL/kg\n• Each kg above 20: 20 mL/kg',
  references: [
    'Holliday MA, Segar WE. The maintenance need for water in parenteral fluid therapy. Pediatrics. 1957;19(5):823-832.',
    'Feld LG, Neuspiel DR, Foster BA, et al. Clinical practice guideline: maintenance intravenous fluids in children. Pediatrics. 2018;142(6):e20183083.',
  ],
  resultUnit: 'mL/day',
};

export default maintenanceFluidsConfig;
