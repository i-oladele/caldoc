/**
 * Checks that every calculator listed in the app can actually be opened and used:
 * it is in the registry the calculator screen reads, and its fields are well formed.
 */
import fs from 'fs';
import path from 'path';

import { CALCULATORS, getCalculator } from '@/calculators';
import { runCalculator } from '@/calculators/form';
import { CALCULATIONS } from '@/data/calculations';

const CALCULATORS_DIR = path.join(__dirname, '..', 'calculators');

/** Config files that exist but are deliberately not offered in the app yet. */
const UNLISTED = ['critical-care/apache-ii', 'respiratory/p50'];

describe('calculator registry', () => {
  it('has unique ids in the list', () => {
    const ids = CALCULATIONS.map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('registers exactly the calculators the lists show', () => {
    expect(Object.keys(CALCULATORS).sort()).toEqual(CALCULATIONS.map(c => c.id).sort());
  });

  it('registers or deliberately leaves out every calculator file', () => {
    const files = fs
      .readdirSync(CALCULATORS_DIR, { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .flatMap(dir =>
        fs.readdirSync(path.join(CALCULATORS_DIR, dir.name))
          .filter(file => file.endsWith('.ts'))
          .map(file => `${dir.name}/${file.replace(/\.ts$/, '')}`),
      );
    const registeredFiles = CALCULATIONS.map(c => `${c.category}/${c.id}`);
    expect(files.filter(file => !registeredFiles.includes(file) && !UNLISTED.includes(file))).toEqual([]);
    expect(registeredFiles.filter(file => !files.includes(file))).toEqual([]);
  });

  it('returns nothing for unknown ids, including inherited object keys', () => {
    expect(getCalculator('no-such-calculator')).toBeUndefined();
    expect(getCalculator('toString')).toBeUndefined();
    expect(getCalculator('__proto__')).toBeUndefined();
  });

  describe.each(CALCULATIONS.map(c => [c.id, c] as const))('%s', id => {
    const config = getCalculator(id)!;

    it('is registered under its own id', () => {
      expect(config).toBeDefined();
      expect(config.id).toBe(id);
    });

    it('has fields that each have a unique id and a type', () => {
      expect(config.fields.length).toBeGreaterThan(0);
      for (const field of config.fields) {
        expect(typeof field.id).toBe('string');
        expect(field.id.length).toBeGreaterThan(0);
        expect(['number', 'select', 'radio', 'checkbox', 'date']).toContain(field.type);
        if (field.type === 'select' || field.type === 'radio') {
          expect(field.options?.length).toBeGreaterThan(0);
        }
      }
      const ids = config.fields.map(f => f.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('lists references as an array', () => {
      expect(Array.isArray(config.references)).toBe(true);
    });

    it('rejects an empty form, or returns a finite result when every input is optional', () => {
      const outcome = runCalculator(config, {});
      if (outcome.ok) {
        expect(Number.isFinite(outcome.result.result)).toBe(true);
      } else {
        expect(Object.keys(outcome.fieldErrors).length > 0 || outcome.formError).toBeTruthy();
      }
    });

    it('gives every number field limits, so mistyped or wrong-unit values are caught', () => {
      for (const field of config.fields.filter(f => f.type === 'number')) {
        expect([field.id, typeof field.min, typeof field.max]).toEqual([field.id, 'number', 'number']);
        expect(field.min!).toBeLessThan(field.max!);
      }
    });

    it('marks each selectable unit list with exactly one base unit', () => {
      for (const field of config.fields.filter(f => f.units)) {
        expect([field.id, field.units!.filter(unit => unit.factor === 1).length]).toEqual([field.id, 1]);
      }
    });
  });
});
