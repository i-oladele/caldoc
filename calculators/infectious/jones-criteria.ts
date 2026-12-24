import { choice, check } from '@/calculators/fields';
import type { CalculatorConfig } from '@/calculators/types';

export const jonesCriteriaConfig: CalculatorConfig = {
  id: 'jones-criteria',
  name: 'Jones Criteria (2015)',
  description: 'Diagnosis of acute rheumatic fever, by population risk.',
  category: 'infectious',
  fields: [
    choice('population', 'Population', [['Moderate or high risk', 'high'], ['Low risk', 'low']], {
      hint: 'Low risk means rheumatic fever in no more than 2 per 100,000 school-age children a year. Most of sub-Saharan Africa is not low risk.',
      defaultValue: 'high',
    }),
    choice('episode', 'Episode', [['First', 'first'], ['Recurrent', 'recurrent']], { defaultValue: 'first' }),
    check('strep', 'Evidence of a recent group A streptococcal infection', 'Positive throat culture or rapid antigen test, or raised or rising ASO or anti-DNase B.'),
    check('carditis', 'Carditis', 'Clinical, or on echocardiography alone (subclinical).'),
    choice('joints', 'Joints', [
      ['None', 'none'],
      ['Pain in one joint (monoarthralgia)', 'monoarthralgia'],
      ['Pain in several joints (polyarthralgia)', 'polyarthralgia'],
      ['Arthritis of one joint', 'monoarthritis'],
      ['Arthritis of several joints', 'polyarthritis'],
    ]),
    check('chorea', 'Sydenham chorea'),
    check('erythema', 'Erythema marginatum'),
    check('nodules', 'Subcutaneous nodules'),
    check('fever', 'Fever', 'At least 38 °C in moderate or high-risk populations, 38.5 °C in low-risk ones.'),
    check('inflammation', 'Raised ESR or CRP', 'ESR ≥ 30 mm/h (≥ 60 in low-risk populations), or CRP ≥ 3 mg/dL (30 mg/L).'),
    check('prInterval', 'Prolonged PR interval for age', 'Not counted if carditis is present.'),
  ],
  calculate: v => {
    const high = v.population === 'high';
    const majorJoints = high ? ['monoarthritis', 'polyarthritis', 'polyarthralgia'] : ['polyarthritis'];
    const minorJoint = high ? 'monoarthralgia' : 'polyarthralgia';
    const joints = String(v.joints);
    const majors = [v.carditis, v.chorea, v.erythema, v.nodules, majorJoints.includes(joints)].filter(x => x === true).length;
    const minors = [v.fever, v.inflammation, v.prInterval === true && v.carditis !== true, joints === minorJoint].filter(x => x === true).length;
    const enough = majors >= 2 || (majors === 1 && minors >= 2) || (v.episode === 'recurrent' && minors >= 3);
    const met = enough && v.strep === true;
    return {
      result: majors,
      headline: met
        ? 'Criteria met: acute rheumatic fever'
        : enough
          ? 'Enough features, but no evidence of streptococcal infection'
          : 'Criteria not met',
      interpretation:
        `${majors} major and ${minors} minor criteria.\n\n` +
        (met
          ? 'Exclude other causes, arrange echocardiography, treat the streptococcal infection, and start long-term secondary prophylaxis (benzathine penicillin).'
          : enough
            ? 'Look for streptococcal infection: throat culture, ASO and anti-DNase B. Evidence may be missing when chorea appears late.'
            : 'If suspicion is high where rheumatic fever is common, arrange echocardiography and follow up: the diagnosis can be made later.') +
        '\n\nPolyarthralgia counts as major only after other causes are excluded, and a joint feature counts once.',
      status: met ? 'danger' : enough ? 'warning' : 'success',
    };
  },
  formula:
    'Needs evidence of group A streptococcal infection, plus:\n• First episode: 2 major, or 1 major + 2 minor\n• Recurrent: 2 major, or 1 major + 2 minor, or 3 minor\n\n' +
    'Major: carditis, chorea, erythema marginatum, subcutaneous nodules, and arthritis (polyarthritis; in moderate or high-risk populations also monoarthritis or polyarthralgia)\n\n' +
    'Minor: fever, raised ESR or CRP, prolonged PR interval, and polyarthralgia (monoarthralgia in moderate or high-risk populations)',
  references: [
    'Gewitz MH, Baltimore RS, Tani LY, et al. Revision of the Jones Criteria for the diagnosis of acute rheumatic fever in the era of Doppler echocardiography: a scientific statement from the American Heart Association. Circulation. 2015;131(20):1806-1818.',
  ],
  resultUnit: 'major criteria',
};

export default jonesCriteriaConfig;
