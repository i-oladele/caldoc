import { formatResult, initialValues, runCalculator } from '@/calculators/form';
import { gestationalAgeConfig } from '@/calculators/obstetrics/gestational-age';
import type { CalculatorConfig } from '@/calculators/types';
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
    expect(runCalculator(baseConfig, { a: '4' })).toEqual({ ok: true, result: { result: 4, interpretation: '' } });
  });

  it('turns a string from validate into a form-level message', () => {
    const config = { ...baseConfig, validate: () => 'Please select a score for pulse' };
    expect(runCalculator(config, {})).toEqual({ ok: false, fieldErrors: {}, formError: 'Please select a score for pulse' });
  });

  it('puts messages for known fields under those fields and keeps the rest as a form-level message', () => {
    const config = { ...baseConfig, validate: () => ({ a: 'A is required', targetRange: 'Range is invalid' }) };
    expect(runCalculator(config, {})).toEqual({
      ok: false,
      fieldErrors: { a: 'A is required' },
      formError: 'Range is invalid',
    });
  });

  it('treats an empty error object as valid', () => {
    const config = { ...baseConfig, validate: () => ({}) };
    expect(runCalculator(config, { a: '2' }).ok).toBe(true);
  });

  it('never shows a non-finite result', () => {
    const outcome = runCalculator(baseConfig, { a: 'abc' });
    expect(outcome.ok).toBe(false);
  });

  it('reports a calculation that throws instead of crashing the screen', () => {
    const config = { ...baseConfig, calculate: () => { throw new Error('boom'); } };
    const outcome = runCalculator(config, { a: '1' });
    expect(outcome.ok).toBe(false);
    if (!outcome.ok) expect(outcome.formError).toMatch(/check the inputs/);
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
