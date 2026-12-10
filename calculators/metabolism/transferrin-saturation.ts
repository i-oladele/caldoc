import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { IRON } from '@/calculators/units';
import { num } from '@/calculators/form';

export const transferrinSaturationConfig: CalculatorConfig = {
  id: 'transferrin-saturation',
  name: 'Transferrin Saturation',
  description: 'Calculates transferrin saturation percentage using serum iron and total iron binding capacity (TIBC) to assess iron status.',
  category: 'metabolism',
  fields: [
    {
      id: 'serumIron',
      min: 5,
      max: 500,
      units: IRON,
      type: 'number',
      label: 'Serum Iron',
      placeholder: 'Enter serum iron (mcg/dL)',
      keyboardType: 'decimal-pad',
    },
    {
      id: 'tibc',
      min: 50,
      max: 1000,
      units: IRON,
      type: 'number',
      label: 'Total Iron Binding Capacity',
      placeholder: 'Enter TIBC (mcg/dL)',
      keyboardType: 'decimal-pad',
    }
  ],
  validate: (values: CalculatorValues) =>
    num(values, 'serumIron') > num(values, 'tibc') ? { serumIron: 'Serum iron cannot be higher than TIBC.' } : null,
  calculate: (values: CalculatorValues) => {
    const iron = num(values, 'serumIron');
    const tibc = num(values, 'tibc');
    const saturation = (iron / tibc) * 100;
    
    let interpretation = '';
    let status: 'success' | 'warning' | 'danger';
    
    if (saturation < 15) {
      interpretation = 'Low Saturation (Iron Deficiency)';
      status = 'danger'; // Red for abnormal (low)
    } else if (saturation <= 50) {
      interpretation = 'Normal Saturation';
      status = 'success'; // Green for normal
    } else {
      interpretation = 'High Saturation (Iron Overload)';
      status = 'danger'; // Red for abnormal (high)
    }
    
    // Add a warning status for values near the upper limit of normal
    if (saturation > 45 && saturation <= 50) {
      interpretation = 'High-Normal Saturation';
      status = 'warning'; // Yellow for borderline high
    }
    
    const details = [
      `Transferrin Saturation: ${saturation.toFixed(1)}%`,
      `Interpretation: ${interpretation}`,
      '',
      'Reference Ranges:',
      '• Normal: 15-45%',
      '• Low: <15% (Iron Deficiency)',
      '• High: >45% (Potential Iron Overload)',
      '',
      'Clinical Notes:',
      '• Low saturation may indicate iron deficiency',
      '• High saturation may indicate iron overload or hemochromatosis',
      '• Always interpret in clinical context with ferritin and other iron studies'
    ];
    
    return {
      result: saturation,
      status: status,
      resultUnit: '%',
      interpretation: `Transferrin Saturation: ${saturation.toFixed(1)}%\n${interpretation}`,
      details: details
    };
  },
  formula: 'Transferrin Saturation = (Serum Iron / TIBC) × 100',
  references: [
    'Camaschella C. Iron-deficiency anemia. N Engl J Med. 2015;372(19):1832-1843.'
  ],
  resultUnit: '%'  // Added missing unit
};

export default transferrinSaturationConfig;
