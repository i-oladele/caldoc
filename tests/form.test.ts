import { checkFields, formatResult, initialValues, parseNumber, runCalculator, unitSetKey, withUnit } from '@/calculators/form';
import { gestationalAgeConfig } from '@/calculators/obstetrics/gestational-age';
import type { CalculatorConfig } from '@/calculators/types';
import { BILIRUBIN, CREATININE, URINE_CREATININE } from '@/calculators/units';
import { formatLongDate, localIsoDate, parseIsoDate } from '@/utils/dates';

const baseConfig: CalculatorConfig = {
  id: 'test',
  name: 'Test',
  description: '',
  category: 'general',
  fields: [
    { id: 'a', label: 'A', type: 'number' },
    { id: 'unit', label: 'Unit', type: 'radio', options: [{ label: 'x', value: 'x' }], defaultValue: 'x' },
  ],
  validate: () => null,
  calculate: values => ({ result: Number(values.a), interpretation: '' }),
  references: [],
  resultUnit: '',
};

describe('formatResult', () => {
  it.each([
    [15, '15'],
    [87, '87'],
    [24.7, '24.7'],
    [1.8333333, '1.83'],
    [0.005, '0.01'],
    [-0.001, '0'],
    [0, '0'],
    [-3.456, '-3.46'],
    [NaN, '--'],
    [Infinity, '--'],
  ])('%p -> %p', (value, expected) => {
    expect(formatResult(value)).toBe(expected);
  });
});

describe('initialValues', () => {
  it('applies defaults and leaves other fields empty', () => {
    expect(initialValues(baseConfig)).toEqual({ unit: 'x' });
  });

  it('calls function defaults each time, so "today" is never stale', () => {
    const values = initialValues(gestationalAgeConfig);
    expect(values).toEqual({ currentDate: localIsoDate() });
  });
});

describe('runCalculator', () => {
  it('returns the result when validation passes', () => {
    expect(runCalculator(baseConfig, { a: '4', unit: 'x' })).toEqual({ ok: true, result: { result: 4, interpretation: '' } });
  });

  it('checks each field before the calculator\'s own checks', () => {
    const validate = jest.fn(() => null);
    expect(runCalculator({ ...baseConfig, validate }, {})).toEqual({
      ok: false,
      fieldErrors: { a: 'Enter a value.', unit: 'Choose an option.' },
      formError: null,
    });
    expect(validate).not.toHaveBeenCalled();
  });

  it('turns a string from validate into a form-level message', () => {
    const config = { ...baseConfig, validate: () => 'Please select a score for pulse' };
    expect(runCalculator(config, { a: '1', unit: 'x' })).toEqual({ ok: false, fieldErrors: {}, formError: 'Please select a score for pulse' });
  });

  it('puts messages for known fields under those fields and keeps the rest as a form-level message', () => {
    const config = { ...baseConfig, validate: () => ({ a: 'A is too high', targetRange: 'Range is invalid' }) };
    expect(runCalculator(config, { a: '1', unit: 'x' })).toEqual({
      ok: false,
      fieldErrors: { a: 'A is too high' },
      formError: 'Range is invalid',
    });
  });

  it('treats an empty error object as valid', () => {
    const config = { ...baseConfig, validate: () => ({}) };
    expect(runCalculator(config, { a: '2', unit: 'x' }).ok).toBe(true);
  });

  it('refuses text that is not a number', () => {
    expect(runCalculator(baseConfig, { a: 'abc', unit: 'x' })).toMatchObject({ ok: false, fieldErrors: { a: 'Enter a number.' } });
    expect(runCalculator(baseConfig, { a: '12abc', unit: 'x' }).ok).toBe(false);
    expect(runCalculator(baseConfig, { a: '1.2.3', unit: 'x' }).ok).toBe(false);
  });

  it('reports a calculation that throws instead of crashing the screen', () => {
    const config = { ...baseConfig, calculate: () => { throw new Error('boom'); } };
    const outcome = runCalculator(config, { a: '1', unit: 'x' });
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) expect(outcome.formError).toMatch(/check the inputs/);
  });
});

describe('parseNumber', () => {
  it.each([
    ['12', 12],
    [' 7.4 ', 7.4],
    ['.5', 0.5],
    ['-3', -3],
    ['1,5', 1.5],
    ['0,125', 0.125],
    ['12,75', 12.75],
    ['1200', 1200],
  ])('reads %p as %p', (text, expected) => {
    expect(parseNumber(text)).toEqual({ value: expected });
  });

  it.each(['1,200', '12,000', '1,000,000'])('refuses %p, which could be a thousands separator or a decimal comma', text => {
    expect(parseNumber(text)).toEqual({ error: expect.stringMatching(/without a comma/) });
  });

  it.each(['', 'abc', '1 200', '1.2.3', '7.4x', '--1'])('refuses %p', text => {
    expect('error' in parseNumber(text)).toBe(true);
  });
});

describe('field checks', () => {
  const config: CalculatorConfig = {
    ...baseConfig,
    fields: [
      { id: 'creatinine', label: 'Creatinine', type: 'number', min: 0.1, max: 25, units: CREATININE },
      { id: 'note', label: 'Optional', type: 'number', min: 0, max: 10, required: false },
      { id: 'flag', label: 'Flag', type: 'checkbox' },
    ],
    calculate: values => ({ result: Number(values.creatinine), interpretation: '' }),
  };

  it('converts a value entered in another unit to the base unit', () => {
    const outcome = runCalculator(config, { creatinine: '88.4', creatinineUnit: 'umol/L' });
    expect(outcome.ok && outcome.result.result).toBeCloseTo(1, 6);
  });

  it('checks limits in the base unit and states them in the unit chosen', () => {
    expect(runCalculator(config, { creatinine: '106', creatinineUnit: 'mg/dL' })).toMatchObject({
      fieldErrors: { creatinine: 'Enter a value between 0.1 and 25 mg/dL.' },
    });
    expect(runCalculator(config, { creatinine: '1.2', creatinineUnit: 'umol/L' })).toMatchObject({
      fieldErrors: { creatinine: 'Enter a value between 8.84 and 2210 µmol/L.' },
    });
  });

  it('leaves optional fields out when blank, and treats unticked boxes as false', () => {
    const { values, fieldErrors } = checkFields(config, { creatinine: '1', note: '  ' });
    expect(fieldErrors).toEqual({});
    expect(values).not.toHaveProperty('note');
    expect(values.flag).toBe(false);
  });

  it('refuses an option that is not offered', () => {
    expect(runCalculator(baseConfig, { a: '1', unit: 'y' })).toMatchObject({ fieldErrors: { unit: 'Choose an option.' } });
  });
});

describe('choosing a unit', () => {
  const config: CalculatorConfig = {
    ...baseConfig,
    fields: [
      { id: 'bilirubin', label: 'Bilirubin', type: 'number', min: 0.1, max: 50, units: BILIRUBIN },
      { id: 'creatinine', label: 'Creatinine', type: 'number', min: 0.1, max: 25, units: CREATININE },
      { id: 'urineCreatinine', label: 'Urine creatinine', type: 'number', min: 1, max: 1000, units: URINE_CREATININE },
    ],
  };
  const start = { bilirubinUnit: 'mg/dL', creatinineUnit: 'mg/dL', urineCreatinineUnit: 'mg/dL' };

  it('also sets empty fields measured in the same units', () => {
    expect(withUnit(config, start, 'bilirubin', 'umol/L')).toEqual({
      bilirubinUnit: 'umol/L', creatinineUnit: 'umol/L', urineCreatinineUnit: 'mg/dL',
    });
  });

  it('leaves a field that already has a value in its own unit', () => {
    expect(withUnit(config, { ...start, creatinine: '1.2' }, 'bilirubin', 'umol/L')).toMatchObject({
      bilirubinUnit: 'umol/L', creatinineUnit: 'mg/dL',
    });
  });
});

describe('initial units', () => {
  const config: CalculatorConfig = {
    ...baseConfig,
    fields: [{ id: 'creatinine', label: 'Creatinine', type: 'number', min: 0.1, max: 25, units: CREATININE }],
  };

  it('starts with the first unit, or the unit last chosen for the same kind of value', () => {
    expect(initialValues(config)).toEqual({ creatinineUnit: 'mg/dL' });
    expect(initialValues(config, { [unitSetKey(CREATININE)]: 'umol/L' })).toEqual({ creatinineUnit: 'umol/L' });
  });

  it('ignores a remembered unit the field does not offer', () => {
    expect(initialValues(config, { [unitSetKey(CREATININE)]: 'mmol/L' })).toEqual({ creatinineUnit: 'mg/dL' });
  });
});

describe('dates', () => {
  it('parses real calendar dates only', () => {
    expect(parseIsoDate('2026-01-01')).toBe(Date.UTC(2026, 0, 1));
    expect(parseIsoDate('2026-02-30')).toBeNull();
    expect(parseIsoDate('2026-1-1')).toBeNull();
    expect(parseIsoDate('')).toBeNull();
    expect(parseIsoDate(true)).toBeNull();
  });

  it('formats without depending on the device time zone', () => {
    expect(formatLongDate(Date.UTC(2026, 9, 8))).toBe('October 8, 2026');
  });

  it('uses the local calendar day for "today"', () => {
    expect(localIsoDate(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
  });
});

describe('gestational age across time zones', () => {
  const originalTz = process.env.TZ;
  afterEach(() => {
    process.env.TZ = originalTz;
  });

  it.each(['America/Los_Angeles', 'America/New_York', 'UTC', 'Africa/Lagos', 'Asia/Tokyo', 'Pacific/Auckland'])(
    'gives LMP + 280 days as the due date in %s',
    timeZone => {
      process.env.TZ = timeZone;
      const outcome = runCalculator(gestationalAgeConfig, { lmpDate: '2026-01-01', currentDate: '2026-03-12' });
      expect(outcome.ok).toBe(true);
      if (!outcome.ok) return;
      expect(outcome.result.result).toBe(10);
      expect(outcome.result.interpretation).toContain('Gestational age: 10 weeks and 0 days');
      expect(outcome.result.interpretation).toContain('Estimated due date: October 8, 2026');
      expect(outcome.result.interpretation).toContain('Time to due date: 30 weeks and 0 days');
    },
  );

  it('counts days correctly across a daylight-saving change', () => {
    process.env.TZ = 'America/New_York';
    // US clocks go forward on 8 March 2026; this span is exactly 14 days.
    const outcome = runCalculator(gestationalAgeConfig, { lmpDate: '2026-03-01', currentDate: '2026-03-15' });
    expect(outcome.ok && outcome.result.interpretation).toContain('Gestational age: 2 weeks and 0 days');
  });

  it('flags dates in the wrong order or implausibly far apart', () => {
    expect(runCalculator(gestationalAgeConfig, { lmpDate: '2026-03-12', currentDate: '2026-01-01' })).toMatchObject({
      ok: false,
      fieldErrors: { lmpDate: expect.stringMatching(/before/) },
    });
    expect(runCalculator(gestationalAgeConfig, { lmpDate: '2024-01-01', currentDate: '2026-01-01' })).toMatchObject({
      ok: false,
      fieldErrors: { lmpDate: expect.stringMatching(/44 weeks/) },
    });
  });

  it('says when the due date has passed', () => {
    const outcome = runCalculator(gestationalAgeConfig, { lmpDate: '2026-01-01', currentDate: '2026-10-15' });
    expect(outcome.ok && outcome.result.interpretation).toContain('Past the due date by 1 week and 0 days');
  });
});
