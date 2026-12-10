import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { num } from '@/calculators/form';

export const lactateClearanceConfig: CalculatorConfig = {
  id: 'lactate-clearance',
  name: 'Lactate Clearance',
  description: 'Measures improvement or worsening in tissue oxygenation by calculating the percentage change in lactate levels over time.',
  category: 'critical-care',
  resultUnit: '%',
  fields: [
    {
      id: 'initialLactate',
      min: 0.1,
      max: 30,
      type: 'number',
      label: 'Initial Lactate',
      placeholder: 'Enter initial lactate level',
      unit: 'mmol/L',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'repeatLactate',
      min: 0,
      max: 30,
      type: 'number',
      label: 'Repeat Lactate',
      placeholder: 'Enter repeat lactate level',
      unit: 'mmol/L',
      keyboardType: 'decimal-pad',
    }
  ],
  calculate: (values: CalculatorValues) => {
    const initial = num(values, 'initialLactate');
    const repeat = num(values, 'repeatLactate');
    
    if (initial === 0) {
      return { 
        result: 0, 
        interpretation: 'Cannot calculate clearance: initial lactate is 0',
        status: 'danger' as const
      };
    }
    
    const clearance = ((initial - repeat) / initial) * 100;
    
    let interpretation: string;
    let status: 'success' | 'warning' | 'danger';
    
    if (clearance >= 10) {
      interpretation = 'Adequate clearance (≥10%)';
      status = 'success';
    } else if (clearance >= 0) {
      interpretation = 'Borderline clearance (0-10%)';
      status = 'warning';
    } else {
      interpretation = 'Worsening lactate levels (negative clearance)';
      status = 'danger';
    }
    
    return {
      result: parseFloat(clearance.toFixed(1)),
      interpretation,
      status
    };
  },
  formula: 'Clearance (%) = [(Initial Lactate - Repeat Lactate) / Initial Lactate] × 100',
  references: [
    'Nguyen HB, Rivers EP, Knoblich BP, et al. Early lactate clearance is associated with improved outcome in severe sepsis and septic shock. Crit Care Med. 2004;32(8):1637-1642.',
    'Jones AE, Shapiro NI, Trzeciak S, et al. Lactate clearance vs central venous oxygen saturation as goals of early sepsis therapy: a randomized clinical trial. JAMA. 2010;303(8):739-746.'
  ]
};
