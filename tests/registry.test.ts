/**
 * Checks that every calculator listed in the app can actually be opened and used:
 * its config file exists, exports the name the screen looks up, and has well-formed fields.
 */
import fs from 'fs';
import path from 'path';

import type { CalculatorConfig } from '@/app/calculator/config/calculator';
import { CALCULATIONS } from '@/data/calculations';

const ROOT = path.join(__dirname, '..');
const CATEGORIES_DIR = path.join(ROOT, 'app/calculator/config/categories');

/** The export name the calculator screen derives from an id, e.g. 'cha2ds2-vasc' -> 'cha2ds2VascConfig'. */
const exportName = (id: string) => `${id.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())}Config`;

const loadConfig = (category: string, id: string): CalculatorConfig =>
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require(path.join(CATEGORIES_DIR, category.toLowerCase(), id))[exportName(id)];

describe('calculator registry', () => {
  it('has unique ids', () => {
    const ids = CALCULATIONS.map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  describe.each(CALCULATIONS.map(c => [`${c.category.toLowerCase()}/${c.id}`, c] as const))('%s', (_, entry) => {
    const config = loadConfig(entry.category, entry.id);

    it('exports a config under the name the screen looks up', () => {
      expect(config).toBeDefined();
      expect(config.id).toBe(entry.id);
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
      const errors = config.validate({});
      const rejected = errors !== null && (typeof errors === 'string' || Object.keys(errors).length > 0);
      if (!rejected) {
        expect(Number.isFinite(config.calculate({}).result)).toBe(true);
      }
    });
  });
});

describe('calculator screen import map', () => {
  const screenSource = fs.readFileSync(path.join(ROOT, 'app/calculator/[category]/[id].tsx'), 'utf8');
  const keys = [...screenSource.matchAll(/'([a-z-]+\/[a-z0-9-]+)':\s*\(\)\s*=>/g)].map(m => m[1]);

  it('includes every listed calculator', () => {
    const missing = CALCULATIONS
      .map(c => `${c.category.toLowerCase()}/${c.id}`)
      .filter(key => !keys.includes(key));
    expect(missing).toEqual([]);
  });

  it('only points at config files that exist', () => {
    const requiredPaths = [...screenSource.matchAll(/require\('@\/app\/calculator\/config\/categories\/([^']+)'\)/g)].map(m => m[1]);
    expect(requiredPaths.length).toBeGreaterThan(0);
    const missingFiles = requiredPaths.filter(p => !fs.existsSync(path.join(CATEGORIES_DIR, `${p}.ts`)));
    expect(missingFiles).toEqual([]);
  });
});
