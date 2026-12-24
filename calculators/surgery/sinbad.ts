import { scoreCalculator } from '@/calculators/score';

export const sinbadConfig = scoreCalculator({
  id: 'sinbad',
  name: 'SINBAD Score (Diabetic Foot)',
  description: 'Severity of a diabetic foot ulcer.',
  category: 'surgery',
  items: [
    { id: 'site', label: 'Site: midfoot or hindfoot', points: 1 },
    { id: 'ischaemia', label: 'Ischaemia: reduced foot blood flow', hint: 'Pulses reduced or absent.', points: 1 },
    { id: 'neuropathy', label: 'Neuropathy: loss of protective sensation', points: 1 },
    { id: 'infection', label: 'Bacterial infection', points: 1 },
    { id: 'area', label: 'Area: 1 cm² or more', points: 1 },
    { id: 'depth', label: 'Depth: reaches muscle, tendon or deeper', points: 1 },
  ],
  bands: [
    { min: 0, label: 'Less severe ulcer', detail: 'Take pressure off the foot, clean and dress the wound, control glucose, and review weekly.', status: 'warning' },
    { min: 3, label: 'Severe ulcer: slower healing, more amputation', detail: 'Refer to a foot team now. Treat infection, assess the circulation, X-ray for osteomyelitis, and take pressure off the foot.', status: 'danger' },
  ],
  note: 'Tested in Tanzania as well as Europe and Pakistan. Spreading infection, gas, wet gangrene or sepsis is an emergency, whatever the score.',
  resultUnit: 'points (0-6)',
  references: [
    'Ince P, Abbas ZG, Lutale JK, et al. Use of the SINBAD classification system and score in comparing outcome of foot ulcer management on three continents. Diabetes Care. 2008;31(5):964-967.',
  ],
});

export default sinbadConfig;
