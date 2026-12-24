/** Checks every worked example in workedExamples.ts, and the behaviour a single number cannot show. */
import { CALCULATORS, getCalculator } from '@/calculators';
import { calc, run } from './helpers';
import { WORKED_EXAMPLES } from './workedExamples';

describe.each(Object.entries(WORKED_EXAMPLES))('%s', (id, examples) => {
  it.each(examples.map((example, index) => ({ n: index + 1, example })))('worked example $n', ({ example: [values, result, headline = ''] }) => {
    const outcome = calc(getCalculator(id)!, values);
    expect(outcome.result).toBeCloseTo(result, 6);
    expect(outcome.headline).toContain(headline);
  });
});

const text = (id: string, values: Parameters<typeof calc>[1]) => calc(getCalculator(id)!, values).interpretation;

describe('advice that must not be missed', () => {
  it('flags any thought of self-harm on the PHQ-9, however low the total', () => {
    const zero = { ...WORKED_EXAMPLES['phq-9'][0][0], interest: '0', mood: '0', sleep: '0', energy: '0', appetite: '0', failure: '0', concentration: '0', movement: '0' };
    expect(text('phq-9', { ...zero, selfHarm: '1' })).toContain('Assess suicide risk today');
    expect(text('phq-9', { ...zero, selfHarm: '0' })).not.toContain('Assess suicide risk today');
  });

  it('gives the right artesunate preparation for the route', () => {
    expect(text('artesunate-dose', { weight: '60', route: 'iv' })).toContain('10 mg/mL');
    expect(text('artesunate-dose', { weight: '60', route: 'im' })).toContain('20 mg/mL');
    // 144 mg needs three 60 mg vials; exactly 60 mg needs one.
    expect(text('artesunate-dose', { weight: '60', route: 'iv' })).toContain('3 vials');
    expect(text('artesunate-dose', { weight: '25', route: 'iv' })).toContain('1 vial of');
  });

  it('treats a severe systolic pressure in pregnancy whatever the miniPIERS risk', () => {
    expect(calc(getCalculator('minipiers')!, { parity: 'multiparous', gestation: '38', systolic: '165', protein: '0' })).toMatchObject({
      status: 'danger',
      interpretation: expect.stringContaining('treat it now'),
    });
  });

  it('warns when a fluid would move sodium the wrong way', () => {
    // 0.9% saline has more sodium than a patient at 110, but less than one at 160.
    expect(text('sodium-change', { patient: 'man', weight: '70', sodium: '150', fluid: '154' })).toContain('wrong direction');
    expect(text('sodium-change', { patient: 'man', weight: '70', sodium: '160', fluid: '154' })).not.toContain('wrong direction');
  });

  it('splits acetylcysteine into its three bags', () => {
    const plan = text('acetylcysteine', { weight: '60' });
    expect(plan).toContain('9000 mg (45 mL of 200 mg/mL) over 1 hour');
    expect(plan).toContain('3000 mg (15 mL of 200 mg/mL) over 4 hours');
    expect(plan).toContain('6000 mg (30 mL of 200 mg/mL) over 16 hours');
  });
});

describe('inputs that cannot be right', () => {
  it.each([
    ['pediatric-transfusion', { weight: '10', hemoglobin: '8', target: '8', donorHct: '60' }, 'target'],
    ['iron-deficit', { weight: '60', hemoglobin: '12', target: '11' }, 'target'],
    ['saag', { serum: '1.5', ascites: '3' }, 'ascites'],
    ['kt-v', { pre: '9', post: '30', hours: '4', ultrafiltration: '2', weight: '60' }, 'post'],
    ['bp-grade', { systolic: '80', diastolic: '120' }, 'diastolic'],
    ['allowable-blood-loss', { weight: '70', volume: '75', start: '25', lowest: '30' }, 'lowest'],
    ['dilution', { stock: '10', wanted: '50', volume: '100' }, 'wanted'],
    ['oxygen-cylinder', { size: '680', pressure: '200', full: '137', flow: '5' }, 'pressure'],
    ['neutrophil-count', { wbc: '4', neutrophils: '80', bands: '30' }, 'bands'],
    ['artemether-lumefantrine', { weight: '4.9' }, 'weight'],
    ['artesunate-amodiaquine', { weight: '4.4' }, 'weight'],
  ])('%s explains the problem under the field', (id, values, field) => {
    expect(run(getCalculator(id)!, values)).toMatchObject({ ok: false, errors: { [field]: expect.any(String) } });
  });
});

describe('written content', () => {
  const configs = Object.values(CALCULATORS);

  it('gives every calculator a formula and at least one reference', () => {
    expect(configs.filter(config => !config.formula || config.references.length === 0).map(config => config.id)).toEqual([]);
  });

  it('never shows a gap in the formula or result text', () => {
    for (const [id, examples] of Object.entries(WORKED_EXAMPLES)) {
      const config = getCalculator(id)!;
      for (const [values] of examples) {
        const { headline, interpretation } = calc(config, values);
        expect([id, `${headline} ${interpretation} ${config.formula}`.match(/undefined|NaN|Infinity|\[object/)]).toEqual([id, null]);
      }
    }
  });

  it('gives every option in a list a different value, so no answer selects two', () => {
    for (const config of configs) {
      for (const field of config.fields) {
        const values = field.options?.map(option => option.value) ?? [];
        expect([config.id, field.id, new Set(values).size]).toEqual([config.id, field.id, values.length]);
      }
    }
  });
});
