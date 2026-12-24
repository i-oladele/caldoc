import { CALCULATIONS } from '@/data/calculations';
import { POPULAR, searchCalculations, SPECIALTIES } from '@/utils/search';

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
    expect(ids('typhoid')).toEqual(['mannheim']);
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
    expect(POPULAR.filter(id => !all.has(id))).toEqual([]);
    expect(new Set(SPECIALTIES)).toEqual(new Set(CALCULATIONS.map(calc => calc.category)));
  });
});
