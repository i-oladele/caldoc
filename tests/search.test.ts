import { CALCULATIONS } from '@/data/calculations';
import { FOR_NIGERIA, POPULAR, searchCalculations, searchWithSuggestions, SPECIALTIES } from '@/utils/search';

const ids = (query: string) => searchCalculations(CALCULATIONS, query).map(calc => calc.id);

describe('search', () => {
  it('puts a calculator whose name starts with the query first', () => {
    expect(ids('egfr')[0]).toBe('egfr');
    expect(ids('meld')[0]).toBe('meld');
    expect(ids('sofa')[0]).toBe('sofa');
  });

  it('reads subscripts as plain digits', () => {
    expect(ids('cha2ds2').slice(0, 2).sort()).toEqual(['cha2ds2', 'cha2ds2-vasc']);
    expect(ids('chads')).toContain('cha2ds2-vasc');
  });

  it('finds calculators by condition and everyday words', () => {
    expect(ids('sepsis')).toContain('sofa');
    expect(ids('pneumonia')).toContain('curb65');
    expect(ids('appendicitis')).toEqual(['alvarado']);
    expect(ids('atrial fibrillation')).toContain('cha2ds2-vasc');
    expect(ids('kidney')).toEqual(expect.arrayContaining(['egfr', 'creatinine-clearance', 'fen', 'trp']));
    expect(ids('noradrenaline')).toEqual(['infusion-rate']);
  });

  it('finds specialties by name, including British and American spellings', () => {
    expect(ids('paediatrics')).toContain('apgar');
    expect(ids('pediatrics')).toContain('apgar');
    expect(ids('haematology')).toContain('wells-dvt');
  });

  it('finds the calculators most used in Nigeria by the words doctors there use', () => {
    expect(ids('malaria')).toEqual(expect.arrayContaining(['severe-malaria', 'artesunate-dose', 'artemether-lumefantrine', 'malaria-parasite-density']));
    expect(ids('malaria')).not.toContain('jones-criteria');
    expect(ids('genotype')[0]).toBe('genotype-inheritance');
    expect(ids('sickle cell')).toEqual(expect.arrayContaining(['genotype-inheritance', 'hydroxyurea']));
    expect(ids('pcv')).toEqual(expect.arrayContaining(['red-cell-indices', 'pediatric-transfusion', 'anaemia-severity']));
    expect(ids('kwashiorkor')).toEqual(expect.arrayContaining(['muac', 'therapeutic-feeds', 'resomal']));
    expect(ids('eclampsia')).toEqual(expect.arrayContaining(['minipiers', 'preeclampsia-aspirin']));
    expect(ids('dog bite')).toEqual(['rabies-immunoglobulin']);
    expect(ids('typhoid')).toEqual(['mannheim']);
  });

  it('ignores punctuation and spaces in names', () => {
    for (const [query, id] of [
      ['phq9', 'phq-9'], ['phq 9', 'phq-9'], ['fib4', 'fib-4'], ['gad7', 'gad-7'], ['curb 65', 'curb65'],
      ['cha2ds2vasc', 'cha2ds2-vasc'], ['cha2ds2 vasc', 'cha2ds2-vasc'], ['chadsvasc', 'cha2ds2-vasc'],
    ]) {
      expect(ids(query)[0]).toBe(id);
    }
  });

  it('finds British and American spellings alike', () => {
    expect(ids('hemoglobin')).toEqual(ids('haemoglobin'));
    expect(ids('anemia')).toEqual(ids('anaemia'));
  });

  it('finds calculators by plain words for a problem', () => {
    expect(ids('blood sugar')).toEqual(expect.arrayContaining(['estimated-average-glucose', 'findrisc']));
    expect(ids('low sodium')).toEqual(expect.arrayContaining(['corrected-sodium', 'sodium-change']));
    expect(ids('bp').slice(0, 2).sort()).toEqual(['bp-grade', 'map']);
  });

  it('suggests close matches only when nothing matches, and says so', () => {
    const suggest = (query: string) => {
      const { results, close } = searchWithSuggestions(CALCULATIONS, query);
      return { ids: results.map(calc => calc.id), close };
    };
    expect(suggest('artesunte')).toEqual({ ids: expect.arrayContaining(['artesunate-dose']), close: true });
    expect(suggest('egrf').ids[0]).toBe('egfr');
    expect(suggest('egfr').close).toBe(false);
    for (const query of ['ranson', 'zzzz', '-']) expect(suggest(query)).toEqual({ ids: [], close: false });
  });

  it('requires every word to match', () => {
    expect(ids('glasgow coma')).toEqual(expect.arrayContaining(['gcs', 'pediatric-gcs']));
    expect(ids('glasgow coma')).not.toContain('glasgow-blatchford');
    expect(ids('zzzz')).toEqual([]);
  });

  it('returns everything, by name, for an empty query', () => {
    expect(ids('  ')).toHaveLength(CALCULATIONS.length);
  });

  it('only offers calculators and specialties that exist', () => {
    const all = new Set(CALCULATIONS.map(calc => calc.id));
    expect([...POPULAR, ...FOR_NIGERIA].filter(id => !all.has(id))).toEqual([]);
    expect(new Set(SPECIALTIES)).toEqual(new Set(CALCULATIONS.map(calc => calc.category)));
  });
});
