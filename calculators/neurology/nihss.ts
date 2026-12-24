import { scoreCalculator } from '@/calculators/score';

const ARM: [string, number][] = [
  ['No drift for 10 seconds', 0],
  ['Drifts, but does not hit the bed', 1],
  ['Some effort against gravity', 2],
  ['No effort against gravity', 3],
  ['No movement', 4],
];
const LEG: [string, number][] = [['No drift for 5 seconds', 0], ...ARM.slice(1)];

export const nihssConfig = scoreCalculator({
  id: 'nihss',
  name: 'NIH Stroke Scale (NIHSS)',
  description: 'Severity of a stroke on examination.',
  category: 'neurology',
  items: [
    { id: 'loc', label: '1a. Level of consciousness', options: [['Alert', 0], ['Drowsy', 1], ['Stuporous', 2], ['Coma', 3]] },
    { id: 'questions', label: '1b. Asks the month and age', options: [['Both right', 0], ['One right', 1], ['Neither', 2]] },
    { id: 'commands', label: '1c. Open and close eyes, grip and release', options: [['Both right', 0], ['One right', 1], ['Neither', 2]] },
    { id: 'gaze', label: '2. Horizontal gaze', options: [['Normal', 0], ['Partial palsy', 1], ['Forced deviation', 2]] },
    { id: 'visual', label: '3. Visual fields', options: [['No loss', 0], ['Partial hemianopia', 1], ['Complete hemianopia', 2], ['Blind on both sides', 3]] },
    { id: 'facial', label: '4. Facial palsy', options: [['Normal', 0], ['Minor', 1], ['Partial (lower face)', 2], ['Complete', 3]] },
    { id: 'leftArm', label: '5a. Left arm', options: ARM },
    { id: 'rightArm', label: '5b. Right arm', options: ARM },
    { id: 'leftLeg', label: '6a. Left leg', options: LEG },
    { id: 'rightLeg', label: '6b. Right leg', options: LEG },
    { id: 'ataxia', label: '7. Limb ataxia', options: [['Absent', 0], ['In one limb', 1], ['In two limbs', 2]] },
    { id: 'sensory', label: '8. Sensation', options: [['Normal', 0], ['Mild loss', 1], ['Severe loss', 2]] },
    { id: 'language', label: '9. Language', options: [['Normal', 0], ['Mild to moderate aphasia', 1], ['Severe aphasia', 2], ['Mute, or global aphasia', 3]] },
    { id: 'dysarthria', label: '10. Dysarthria', options: [['Normal', 0], ['Mild to moderate', 1], ['Severe', 2]] },
    { id: 'neglect', label: '11. Extinction and inattention', options: [['None', 0], ['One sense', 1], ['Profound', 2]] },
  ],
  bands: [
    { min: 0, label: 'No stroke symptoms scored', detail: 'Posterior circulation strokes can score 0: check gait and look for vertigo.', status: 'success' },
    { min: 1, label: 'Minor stroke', detail: 'Decide on thrombolysis by how disabling the symptoms are.', status: 'warning' },
    { min: 5, label: 'Moderate stroke', detail: 'Assess at once for thrombolysis if within 4.5 hours of onset, once CT has excluded haemorrhage.', status: 'warning' },
    { min: 16, label: 'Moderate to severe stroke', detail: 'Assess at once for thrombolysis and, where available, thrombectomy for large-vessel occlusion.', status: 'danger' },
    { min: 21, label: 'Severe stroke', detail: 'High risk of death and disability. Assess for reperfusion, protect the airway, and watch for brain swelling.', status: 'danger' },
  ],
  note: 'Score what the patient does, not what you think they can do. Score a limb that cannot be tested (amputation, joint fusion) as 0 and write it down.',
  resultUnit: 'points (0-42)',
  references: [
    'Brott T, Adams HP Jr, Olinger CP, et al. Measurements of acute cerebral infarction: a clinical examination scale. Stroke. 1989;20(7):864-870.',
    'Lyden P. Using the National Institutes of Health Stroke Scale: a cautionary tale. Stroke. 2017;48(2):513-519.',
  ],
});

export default nihssConfig;
