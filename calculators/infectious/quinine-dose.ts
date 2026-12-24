import { check, weightKg, show } from '@/calculators/fields';
import { num } from '@/calculators/form';
import type { CalculatorConfig } from '@/calculators/types';

export const quinineDoseConfig: CalculatorConfig = {
  id: 'quinine-dose',
  name: 'IV Quinine Dose (Severe Malaria)',
  description: 'Loading and maintenance infusions when artesunate is not available.',
  category: 'infectious',
  fields: [
    weightKg(2, 200),
    check('recentQuinine', 'Quinine or mefloquine already given', 'Quinine in the last 24 hours, or mefloquine in the last week: leave out the loading dose.'),
  ],
  calculate: v => {
    const weight = num(v, 'weight');
    const loading = weight * 20;
    const maintenance = weight * 10;
    const skip = v.recentQuinine === true;
    return {
      result: Math.round(skip ? maintenance : loading),
      headline: skip
        ? `No loading dose. ${show(maintenance)} mg every 8 hours`
        : `Loading dose ${show(loading)} mg, then ${show(maintenance)} mg every 8 hours`,
      interpretation:
        (skip ? '' : `Loading: ${show(loading)} mg (20 mg/kg) in 5% glucose over 4 hours, once only.\n\n`) +
        `Maintenance: ${show(maintenance)} mg (10 mg/kg) over 4 hours, every 8 hours${skip ? '' : ', starting 8 hours after the loading dose began'}. ` +
        'If IV treatment is still needed after 48 hours, give it every 12 hours.\n\n' +
        'Safety:\n• Never give as an IV bolus: it can cause fatal hypotension. The rate must not exceed 5 mg/kg/hour.\n' +
        '• Check glucose every 4 hours; quinine causes hypoglycaemia, above all in pregnancy.\n• Monitor the ECG if possible (QT interval).\n' +
        '• UK guidance caps the loading dose at 1.4 g and each maintenance dose at 700 mg.\n\n' +
        'Artesunate saves more lives than quinine: switch as soon as it is available. Follow with a full course of an artemisinin-based combination.',
      status: 'warning',
    };
  },
  formula: 'Loading = 20 mg/kg quinine dihydrochloride (salt)\nMaintenance = 10 mg/kg every 8 hours\nMaximum rate = 5 mg/kg/hour',
  references: [
    'World Health Organization. Management of severe malaria: a practical handbook. 3rd ed. Geneva: WHO; 2012.',
    'Lalloo DG, Shingadia D, Bell DJ, et al. UK malaria treatment guidelines 2016. J Infect. 2016;72(6):635-649.',
    'Esu EB, Effa EE, Opie ON, Meremikwu MM. Artemether for severe malaria. Cochrane Database Syst Rev. 2019;6:CD010678.',
  ],
  resultUnit: 'mg first dose',
};

export default quinineDoseConfig;
