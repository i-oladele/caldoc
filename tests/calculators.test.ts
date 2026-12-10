/**
 * Reference cases for the clinical calculators.
 *
 * Expected values were worked out by hand from the published formulas (cited in each
 * calculator's references), not by running the app's own code. For the CDC BMI percentiles
 * the expected values come straight from the CDC's published percentile table.
 */
import { abiConfig } from '@/calculators/cardiology/abi';
import { cardiacOutputConfig } from '@/calculators/cardiology/cardiac-output';
import { cha2ds2Config } from '@/calculators/cardiology/cha2ds2';
import { cha2ds2VascConfig } from '@/calculators/cardiology/cha2ds2-vasc';
import { friedewaldConfig } from '@/calculators/cardiology/friedewald';
import { mapConfig } from '@/calculators/cardiology/map';
import { qtcConfig } from '@/calculators/cardiology/qtc';
import { reynoldsConfig, reynoldsRisk } from '@/calculators/cardiology/reynolds';
import { apacheIIConfig } from '@/calculators/critical-care/apache-ii';
import { estimatedBloodLossConfig } from '@/calculators/critical-care/estimated-blood-loss';
import { lactateClearanceConfig } from '@/calculators/critical-care/lactate-clearance';
import { shockIndexConfig } from '@/calculators/critical-care/shock-index';
import { sofaConfig } from '@/calculators/critical-care/sofa';
import { glasgowBlatchfordConfig } from '@/calculators/gastroenterology/glasgow-blatchford';
import { bmiConfig } from '@/calculators/general/bmi';
import { bsaConfig } from '@/calculators/general/bsa';
import { estimatedBloodVolumeConfig } from '@/calculators/general/estimated-blood-volume';
import { ibwConfig } from '@/calculators/general/ibw';
import { hematocritConfig } from '@/calculators/hematology/hematocrit';
import { wellsDvtConfig } from '@/calculators/hematology/wells-dvt';
import { childPughConfig } from '@/calculators/hepatology/child-pugh';
import { meldConfig } from '@/calculators/hepatology/meld';
import { anionGapConfig } from '@/calculators/metabolism/anion-gap';
import { correctedCalciumConfig } from '@/calculators/metabolism/corrected-calcium';
import { serumOsmolalityConfig } from '@/calculators/metabolism/serum-osmolality';
import { transferrinSaturationConfig } from '@/calculators/metabolism/transferrin-saturation';
import { creatinineClearanceConfig } from '@/calculators/nephrology/creatinine-clearance';
import { egfrConfig } from '@/calculators/nephrology/egfr';
import { fenConfig } from '@/calculators/nephrology/fen';
import { trpConfig } from '@/calculators/nephrology/trp';
import { gcsConfig } from '@/calculators/neurology/gcs';
import { gestationalAgeConfig } from '@/calculators/obstetrics/gestational-age';
import { apgarConfig } from '@/calculators/pediatrics/apgar';
import { bmiPercentileConfig, cdcBmiPercentile } from '@/calculators/pediatrics/bmi-percentile';
import { childDoseConfig } from '@/calculators/pediatrics/child-dose';
import { pediatricGcsConfig } from '@/calculators/pediatrics/pediatric-gcs';
import { gravityInfusionConfig } from '@/calculators/pharmacology/gravity-infusion';
import { infusionRateConfig } from '@/calculators/pharmacology/infusion-rate';
import { naranjoConfig } from '@/calculators/pharmacology/naranjo';
import { ahiConfig } from '@/calculators/respiratory/ahi';
import { alveolarGasConfig } from '@/calculators/respiratory/alveolar-gas';
import { bloodOxygenConfig } from '@/calculators/respiratory/blood-oxygen';
import { curb65Config } from '@/calculators/respiratory/curb65';
import { oxygenationIndexConfig } from '@/calculators/respiratory/oxygenation-index';
import { tidalVolumeConfig } from '@/calculators/respiratory/tidal-volume';
import { alvaradoConfig } from '@/calculators/surgery/alvarado';

import { framinghamConfig } from '@/calculators/cardiology/framingham';

import { calc, run } from './helpers';

describe('eGFR (CKD-EPI 2021)', () => {
  const egfr = (age: number, sex: string, creatinine: number, unit = 'mg/dL') =>
    calc(egfrConfig, { age: String(age), sex, creatinine: String(creatinine), creatinineUnit: unit });

  it.each([
    [50, 'female', 0.8, 90],
    [60, 'male', 1.2, 69],
    [30, 'female', 0.5, 129],
  ])('age %d %s, creatinine %d mg/dL -> %d', (age, sex, cr, expected) => {
    expect(egfr(age, sex, cr).result).toBe(expected);
  });

  it('gives low values for raised creatinine (the case the old min/max swap overstated)', () => {
    expect(egfr(60, 'male', 2.5).result).toBe(29); // category G4
    expect(egfr(60, 'male', 2.5).status).toBe('danger');
    expect(egfr(70, 'female', 4.0).result).toBe(11); // category G5
  });

  it('converts µmol/L to mg/dL', () => {
    expect(egfr(60, 'male', 106, 'umol/L').result).toBe(69);
  });

  it('does not ask for or use race', () => {
    expect(egfrConfig.fields.map(f => f.id)).not.toContain('race');
  });

  it('reads creatinine in mg/dL unless µmol/L is chosen, and rejects values implausible for the unit', () => {
    expect(calc(egfrConfig, { age: '60', sex: 'male', creatinine: '1.2' }).result).toBe(69);
    expect(run(egfrConfig, { age: '60', sex: 'male', creatinine: '106', creatinineUnit: 'mg/dL' }).ok).toBe(false);
    expect(run(egfrConfig, { age: '60', sex: 'male', creatinine: '1.2', creatinineUnit: 'umol/L' }).ok).toBe(false);
  });
});

describe('CHA₂DS₂-VASc', () => {
  const score = (values: Record<string, string | boolean>) => calc(cha2ds2VascConfig, values);

  it('counts female sex as one point', () => {
    expect(score({ sex: 'female', ageGroup: 'under65', hypertension: true }).result).toBe(2);
    expect(score({ sex: 'female', ageGroup: '75plus', hypertension: true }).result).toBe(4);
    expect(score({ sex: 'female', ageGroup: 'under65' }).result).toBe(1);
  });

  it('uses sex-specific thresholds: a woman with one other risk factor is "consider", not low risk', () => {
    expect(score({ sex: 'female', ageGroup: 'under65', hypertension: true }).status).toBe('warning');
    expect(score({ sex: 'female', ageGroup: 'under65' }).status).toBe('success');
    expect(score({ sex: 'male', ageGroup: '65to74' }).status).toBe('warning');
    expect(score({ sex: 'male', ageGroup: '75plus' }).status).toBe('danger');
  });

  it('scores 9 with every risk factor', () => {
    expect(score({
      sex: 'female', ageGroup: '75plus', congestiveHF: true, hypertension: true,
      diabetes: true, strokeTIA: true, vascularDisease: true,
    }).result).toBe(9);
  });

  it('requires sex and age group', () => {
    expect(run(cha2ds2VascConfig, { ageGroup: 'under65' }).ok).toBe(false);
    expect(run(cha2ds2VascConfig, { sex: 'male' }).ok).toBe(false);
  });
});

describe('CHADS₂', () => {
  it('reports the Gage 2001 stroke rate for the score', () => {
    expect(calc(cha2ds2Config, { age: '50' }).interpretation).toContain('1.9 per 100 patient-years');
    const all = calc(cha2ds2Config, { congestiveHF: true, hypertension: true, age: '80', diabetes: true, strokeTIA: true });
    expect(all.result).toBe(6);
    expect(all.interpretation).toContain('18.2 per 100 patient-years');
  });
});

describe('MELD / MELD-Na', () => {
  const meld = (values: Record<string, string | boolean>) => calc(meldConfig, values);

  it('calculates MELD and MELD-Na', () => {
    const r = meld({ bilirubin: '2', inr: '1.5', creatinine: '1.2', sodium: '130' });
    expect(r.result).toBe(21);
    expect(r.interpretation).toContain('MELD: 15');
    expect(r.interpretation).toContain('MELD-Na: 21');
  });

  it('returns plain MELD when sodium is not given', () => {
    expect(meld({ bilirubin: '2', inr: '1.5', creatinine: '1.2' }).result).toBe(15);
  });

  it('bounds sodium at 125', () => {
    expect(meld({ bilirubin: '2', inr: '1.5', creatinine: '1.2', sodium: '120' }).result).toBe(25);
  });

  it('sets creatinine to 4.0 on dialysis and caps it at 4.0 otherwise', () => {
    expect(meld({ bilirubin: '1', inr: '1', creatinine: '1', onDialysis: true }).result).toBe(20);
    expect(meld({ bilirubin: '1', inr: '1', creatinine: '6' }).result).toBe(20);
  });

  it('raises lab values below 1.0 to 1.0, giving the minimum score of 6', () => {
    expect(meld({ bilirubin: '0.5', inr: '0.9', creatinine: '0.7', sodium: '125' }).result).toBe(6);
  });

  it('caps the score at 40', () => {
    expect(meld({ bilirubin: '30', inr: '6', creatinine: '4', sodium: '125' }).result).toBe(40);
  });
});

describe('BMI percentile (CDC)', () => {
  // Expected percentiles: BMI values taken from the CDC bmi-age-2022 table.
  it.each([
    ['male', 10, 19.3904, 85],
    ['male', 10, 16.6461, 50],
    ['female', 15, 19.9306, 50],
    ['female', 15, 28.1237, 95],
  ])('%s aged %d with BMI %d is at the %dth percentile (LMS)', (sex, age, bmi, pct) => {
    expect(cdcBmiPercentile(sex as 'male' | 'female', age, bmi).percentile).toBeCloseTo(pct, 1);
  });

  it.each([
    ['male', 10, 26.0869, 98],
    ['female', 15, 36.0283, 99],
  ])('%s aged %d with BMI %d is at the %dth percentile (extended, above the 95th)', (sex, age, bmi, pct) => {
    expect(cdcBmiPercentile(sex as 'male' | 'female', age, bmi).percentile).toBeCloseTo(pct, 1);
  });

  it('matches the CDC worked examples', () => {
    const girl = cdcBmiPercentile('female', 114.5 / 12, 21.2);
    expect(girl.zScore).toBeCloseTo(1.4215, 3);
    expect(girl.percentile).toBeCloseTo(92.24, 1);
    expect(cdcBmiPercentile('male', 50.5 / 12, 22.6).percentile).toBeCloseTo(99.77, 1);
  });

  it('classifies a 15-year-old girl with BMI 29.3 as obese, not healthy', () => {
    const r = calc(bmiPercentileConfig, { age: '15', sex: 'female', weight: '75', height: '160' });
    expect(r.result).toBeGreaterThan(95);
    expect(r.status).toBe('danger');
    expect(r.interpretation).toContain('Class 1 obesity');
  });

  it('identifies class 2 obesity at 120% of the 95th percentile', () => {
    // 10-year-old boy: BMI 27.8, which is 125% of the 95th percentile (22.15)
    const r = calc(bmiPercentileConfig, { age: '10', sex: 'male', weight: '40', height: '120' });
    expect(r.interpretation).toContain('Class 2 obesity');
  });

  it('classifies a typical BMI as healthy weight', () => {
    const r = calc(bmiPercentileConfig, { age: '10', sex: 'male', weight: '32', height: '138' });
    expect(r.status).toBe('success');
    expect(r.result).toBeGreaterThan(5);
    expect(r.result).toBeLessThan(85);
  });

  it('rejects ages outside 2–20 years', () => {
    expect(run(bmiPercentileConfig, { age: '1', sex: 'male', weight: '10', height: '75' }).ok).toBe(false);
    expect(run(bmiPercentileConfig, { age: '21', sex: 'male', weight: '70', height: '175' }).ok).toBe(false);
  });
});

describe('Reynolds Risk Score', () => {
  it.each([
    ['male', 50, 120, 1, 200, 50, false, false, 2.64],
    ['male', 65, 150, 3, 240, 35, true, true, 49.59],
    ['female', 60, 130, 2, 200, 50, false, false, 2.48],
    ['female', 70, 160, 5, 260, 40, true, true, 56.25],
  ])('%s %d, SBP %d, hs-CRP %d, TC %d, HDL %d, smoker %s, FH %s -> %d%%',
    (sex, age, sbp, crp, tc, hdl, smoker, fh, expected) => {
      const risk = reynoldsRisk({
        sex: sex as 'male' | 'female', age, systolicBP: sbp, hsCRP: crp,
        totalCholesterol: tc, hdlCholesterol: hdl, smoker, familyHistory: fh,
      });
      expect(risk).toBeCloseTo(expected, 1);
    });

  it('gives a low risk for a healthy 50-year-old man (was 99.9%)', () => {
    const r = calc(reynoldsConfig, {
      sex: 'male', age: '50', systolicBP: '120', totalCholesterol: '200', hdlCholesterol: '50',
      hsCRP: '1', smoker: 'no', familyHistory: 'no',
    });
    expect(r.result).toBeCloseTo(2.6, 1);
    expect(r.status).toBe('success');
  });

  it('rejects ages below the derivation cohorts', () => {
    const base = { systolicBP: '120', totalCholesterol: '200', hdlCholesterol: '50', hsCRP: '1', smoker: 'no', familyHistory: 'no' };
    expect(run(reynoldsConfig, { ...base, sex: 'male', age: '45' }).ok).toBe(false);
    expect(run(reynoldsConfig, { ...base, sex: 'female', age: '40' }).ok).toBe(false);
  });
});

describe('Naranjo scale', () => {
  const all = (answer: string) => Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`q${i + 1}`, answer]));

  it('scores "No" answers, including the negative and positive ones', () => {
    expect(calc(naranjoConfig, all('yes')).result).toBe(8);
    expect(calc(naranjoConfig, all('no')).result).toBe(1);
    expect(calc(naranjoConfig, all('unknown')).result).toBe(0);
  });

  it('spans the full range of -4 to 13', () => {
    const max = { ...all('yes'), q5: 'no', q6: 'no' };
    expect(calc(naranjoConfig, max).result).toBe(13);
    expect(calc(naranjoConfig, max).interpretation).toContain('Definite');
    const min = { ...all('unknown'), q2: 'no', q4: 'no', q5: 'yes', q6: 'yes' };
    expect(calc(naranjoConfig, min).result).toBe(-4);
    expect(calc(naranjoConfig, min).interpretation).toContain('Doubtful');
  });

  it('treats unanswered questions as "Do not know" and says so', () => {
    const r = calc(naranjoConfig, { q2: 'yes', q3: 'yes', q5: 'no' });
    expect(r.result).toBe(5);
    expect(r.interpretation).toContain('Probable');
    expect(r.interpretation).toContain('7 questions were left blank');
  });
});

describe('Alveolar gas equation', () => {
  it('uses the respiratory quotient entered', () => {
    expect(calc(alveolarGasConfig, { fio2: '0.21', paco2: '40', pb: '760', r: '0.8' }).result).toBeCloseTo(99.7, 1);
    expect(calc(alveolarGasConfig, { fio2: '0.21', paco2: '40', pb: '760', r: '1.0' }).result).toBeCloseTo(109.7, 1);
  });

  it('defaults to sea level and R 0.8, and uses a given barometric pressure', () => {
    expect(calc(alveolarGasConfig, { fio2: '0.21', paco2: '40' }).result).toBeCloseTo(99.7, 1);
    expect(calc(alveolarGasConfig, { fio2: '0.5', paco2: '35', pb: '630' }).result).toBeCloseTo(247.8, 1);
  });

  it('calculates the A–a gradient when PaO₂ is given', () => {
    expect(calc(alveolarGasConfig, { fio2: '0.21', paco2: '40', pao2: '90' }).interpretation).toContain('A–a gradient: 9.7 mmHg');
  });

  it('rejects FiO₂ entered as a percentage', () => {
    expect(run(alveolarGasConfig, { fio2: '21', paco2: '40' }).ok).toBe(false);
  });
});

describe('Glasgow-Blatchford score', () => {
  const base = { bloodUreaUnit: 'mmol/L', bloodUrea: '10', hemoglobin: '11', systolicBP: '105', heartRate: '105', melena: true };

  it('scores a man: urea 4 + Hb 3 + SBP 1 + pulse 1 + melena 1 = 10', () => {
    expect(calc(glasgowBlatchfordConfig, { ...base, sex: 'male' }).result).toBe(10);
  });

  it('uses the women\'s hemoglobin bands: Hb 11 scores 1, not 3', () => {
    expect(calc(glasgowBlatchfordConfig, { ...base, sex: 'female' }).result).toBe(8);
  });

  it('scores syncope, hepatic disease and cardiac failure at 2 each, up to the maximum of 23', () => {
    const r = calc(glasgowBlatchfordConfig, {
      sex: 'male', bloodUreaUnit: 'mmol/L', bloodUrea: '30', hemoglobin: '8', systolicBP: '80', heartRate: '120',
      melena: true, syncope: true, liverDisease: true, heartFailure: true,
    });
    expect(r.result).toBe(23);
    expect(r.status).toBe('danger');
  });

  it('converts BUN in mg/dL to urea in mmol/L', () => {
    expect(calc(glasgowBlatchfordConfig, { ...base, sex: 'male', bloodUreaUnit: 'mg/dL', bloodUrea: '28' }).result).toBe(10);
  });

  it('marks 0–1 as very low risk', () => {
    const r = calc(glasgowBlatchfordConfig, { sex: 'female', bloodUreaUnit: 'mmol/L', bloodUrea: '5', hemoglobin: '13', systolicBP: '125', heartRate: '80' });
    expect(r.result).toBe(0);
    expect(r.status).toBe('success');
  });

  it('rejects hemoglobin entered in g/L', () => {
    expect(run(glasgowBlatchfordConfig, { ...base, sex: 'male', hemoglobin: '110' }).ok).toBe(false);
  });
});

describe('Wells score for DVT', () => {
  it('scores two or more as likely and one or less as unlikely', () => {
    expect(calc(wellsDvtConfig, { activeCancer: true, legSwollen: true }).result).toBe(2);
    expect(calc(wellsDvtConfig, { activeCancer: true, legSwollen: true }).interpretation).toContain('DVT likely');
    expect(calc(wellsDvtConfig, { activeCancer: true }).interpretation).toContain('DVT unlikely');
  });

  it('subtracts 2 for an alternative diagnosis', () => {
    expect(calc(wellsDvtConfig, { alternativeDiagnosis: true }).result).toBe(-2);
    const all = Object.fromEntries(wellsDvtConfig.fields.map(f => [f.id, true]));
    expect(calc(wellsDvtConfig, all).result).toBe(7);
  });
});

describe('calculators whose fields were missing ids', () => {
  it('BMI', () => {
    const r = calc(bmiConfig, { weight: '70', height: '175' });
    expect(r.result).toBeCloseTo(22.9, 1);
    expect(r.status).toBe('success');
    expect(calc(bmiConfig, { weight: '80', height: '175' }).interpretation).toContain('Overweight');
    expect(calc(bmiConfig, { weight: '120', height: '170' }).interpretation).toContain('Obesity class III');
  });

  it('BSA (Mosteller)', () => {
    expect(calc(bsaConfig, { height: '170', weight: '70' }).result).toBeCloseTo(1.82, 2);
  });

  it('Ideal body weight (Devine)', () => {
    expect(calc(ibwConfig, { height: '180', sex: 'male' }).result).toBeCloseTo(75.0, 1);
    expect(calc(ibwConfig, { height: '165', sex: 'female' }).result).toBeCloseTo(56.9, 1);
  });

  it('Hematocrit', () => {
    expect(calc(hematocritConfig, { rbc: '5', mcv: '90', sex: 'male' }).result).toBe(45);
  });

  it("Young's rule", () => {
    expect(calc(childDoseConfig, { adultDose: '500', age: '6' }).result).toBeCloseTo(166.7, 1);
    expect(run(childDoseConfig, { adultDose: '500', age: '15' }).ok).toBe(false);
  });
});

describe('Oxygenation index', () => {
  it('uses the PALICC severity bands', () => {
    const r = calc(oxygenationIndexConfig, { fio2: '0.6', mean_airway_pressure: '15', pao2: '60' });
    expect(r.result).toBe(15);
    expect(r.interpretation).toContain('Moderate pediatric ARDS');
    expect(calc(oxygenationIndexConfig, { fio2: '0.3', mean_airway_pressure: '10', pao2: '100' }).interpretation).toContain('Below the PALICC threshold');
    expect(calc(oxygenationIndexConfig, { fio2: '1.0', mean_airway_pressure: '20', pao2: '100' }).interpretation).toContain('Severe');
  });
});

describe('other calculators (regression checks against hand-worked values)', () => {
  it.each([
    ['MAP 120/80', mapConfig, { systolic: '120', diastolic: '80' }, 93.33],
    ['QTc (Bazett) QT 400 ms, HR 100', qtcConfig, { qt: '400', hr: '100', gender: 'male' }, 516],
    ['Fick cardiac output', cardiacOutputConfig, { vo2: '250', cao2: '20', cvo2: '15' }, 5],
    ['Friedewald LDL', friedewaldConfig, { totalCholesterol: '200', hdl: '50', triglycerides: '150' }, 120],
    ['ABI (lower side)', abiConfig, { rightAnkleSBP: '120', leftAnkleSBP: '100', rightArmSBP: '130', leftArmSBP: '140', symptoms: 'none' }, 0.71],
    ['Shock index', shockIndexConfig, { heartRate: '120', systolicBP: '100' }, 1.2],
    ['Lactate clearance', lactateClearanceConfig, { initialLactate: '4', repeatLactate: '2' }, 50],
    ['Estimated blood loss (Gross)', estimatedBloodLossConfig, { gender: 'male', weight: '70', preopHct: '45', postopHct: '30' }, 1960],
    ['SOFA', sofaConfig, { pao2: '84', fio2: '42', platelets: '90', bilirubin: '2.5', map: '65', vasopressors: 'none', gcs: '13', creatinine: '2.2', urineOutput: '1000' }, 10],
    ['APACHE II, all normal, age 40', apacheIIConfig, { temperature: '37', map: '90', heartRate: '80', respRate: '14', oxygenationType: 'pao2', oxygenationValue: '90', arterialPH: '7.40', sodium: '140', potassium: '4', creatinine: '1', hematocrit: '40', wbc: '8', gcs: '15', age: '40', chronicHealth: 'none' }, 0],
    // Nadler: 0.3669 × 1.75³ + 0.03219 × 70 + 0.6041 = 4.824 L; 0.3561 × 1.65³ + 0.03308 × 60 + 0.1833 = 3.768 L
    ['Estimated blood volume, man 175 cm 70 kg', estimatedBloodVolumeConfig, { sex: 'male', height: '175', weight: '70' }, 4824],
    ['Estimated blood volume, woman 165 cm 60 kg', estimatedBloodVolumeConfig, { sex: 'female', height: '165', weight: '60' }, 3768],
    ['Child-Pugh', childPughConfig, { bilirubin: '2.5', albumin: '3.0', inr: '1.8', ascites: 'mild', encephalopathy: 'none' }, 9],
    ['Anion gap', anionGapConfig, { sodium: '140', chloride: '104', bicarbonate: '24' }, 12],
    ['Corrected calcium', correctedCalciumConfig, { totalCalcium: '8', albumin: '2.5' }, 9.2],
    ['Serum osmolality', serumOsmolalityConfig, { sodium: '140', glucose: '90', bun: '14' }, 290],
    ['Transferrin saturation', transferrinSaturationConfig, { serumIron: '100', tibc: '300' }, 33.33],
    ['Creatinine clearance (Cockcroft-Gault)', creatinineClearanceConfig, { age: '60', weight: '70', creatinine: '1', creatinineUnit: 'mg/dL', gender: 'male' }, 77.78],
    ['FENa', fenConfig, { urineSodium: '40', serumSodium: '140', urineCreatinine: '100', serumCreatinine: '2' }, 0.6],
    ['TRP', trpConfig, { serumPhosphorus: '3', serumCreatinine: '1', urinePhosphorus: '30', urineCreatinine: '100', urineVolume: '1.5' }, 90],
    ['GCS 4/5/6', gcsConfig, { eyeOpening: '4', verbalResponse: '5', motorResponse: '6' }, 15],
    ['GCS 1/1/1', gcsConfig, { eyeOpening: '1', verbalResponse: '1', motorResponse: '1' }, 3],
    ['Gestational age, 70 days', gestationalAgeConfig, { lmpDate: '2026-01-01', currentDate: '2026-03-12' }, 10],
    ['APGAR', apgarConfig, { appearance: '2', pulse: '2', grimace: '2', activity: '2', respiration: '2' }, 10],
    ['Pediatric GCS', pediatricGcsConfig, { eyeOpening: '4', verbalResponse: '5', motorResponse: '6' }, 15],
    // 1000 mL × 20 drops/mL ÷ 480 min = 41.7, rounded to whole drops
    ['Gravity drip rate', gravityInfusionConfig, { volume: '1000', time: '480', timeUnit: 'min', dropFactor: '20' }, 42],
    ['Gravity drip rate, time in hours', gravityInfusionConfig, { volume: '1000', time: '8', timeUnit: 'h', dropFactor: '20' }, 42],
    // 0.005 mg/kg/min × 70 kg × 60 ÷ 1.6 mg/mL = 13.1 mL/h
    ['Infusion rate, mg/kg/min', infusionRateConfig, { dose: '0.005', doseUnit: 'mg/kg/min', weight: '70', concentration: '1.6' }, 13.1],
    ['Infusion rate, µg/kg/min', infusionRateConfig, { dose: '5', doseUnit: 'mcg/kg/min', weight: '70', concentration: '1.6' }, 13.1],
    // 0.1 µg/kg/min × 80 kg × 60 = 480 µg/h; ÷ 80 µg/mL = 6 mL/h
    ['Noradrenaline 0.1 µg/kg/min, 80 kg, 80 µg/mL', infusionRateConfig, { dose: '0.1', doseUnit: 'mcg/kg/min', weight: '80', concentration: '80', concentrationUnit: 'mcg/mL' }, 6],
    ['AHI', ahiConfig, { totalEvents: '150', sleepDuration: '7' }, 21.43],
    ['Arterial O₂ content', bloodOxygenConfig, { hemoglobin: '15', saturation: '98', pao2: '100' }, 20],
    ['CURB-65, all criteria', curb65Config, { confusion: true, urea: '25', respiratoryRate: '32', systolicBP: '85', diastolicBP: '55', age: '70' }, 5],
    ['Tidal volume, male 70 in, 6 mL/kg', tidalVolumeConfig, { height: '70', heightUnit: 'in', sex: 'M', desiredVolume: '6' }, 438],
    ['Tidal volume, female 65 in, 6 mL/kg', tidalVolumeConfig, { height: '65', heightUnit: 'in', sex: 'F', desiredVolume: '6' }, 342],
    // 177.8 cm = 70 in
    ['Tidal volume, male 177.8 cm, 6 mL/kg', tidalVolumeConfig, { height: '177.8', heightUnit: 'cm', sex: 'M', desiredVolume: '6' }, 438],
    ['Alvarado, all criteria', alvaradoConfig, { migratoryPain: true, anorexia: true, nauseaVomiting: true, tendernessRLQ: true, reboundTenderness: true, elevatedTemp: true, leukocytosis: true, leftShift: true }, 10],
  ])('%s', (_, config, values, expected) => {
    expect(calc(config, values).result).toBeCloseTo(expected as number, 1);
  });
});

describe('SOFA', () => {
  const normal = {
    pao2: '95', fio2: '21', platelets: '200', bilirubin: '0.8', map: '80', vasopressors: 'none', gcs: '15', creatinine: '1.0',
  };
  const sofa = (values: Record<string, string | boolean>) => calc(sofaConfig, { ...normal, ...values });

  it('scores 0 for normal values', () => {
    expect(sofa({}).result).toBe(0);
    expect(sofa({}).status).toBe('success');
  });

  it('scores urine output of 200–499 mL/day as 3, even with normal creatinine (was 0)', () => {
    expect(sofa({ urineOutput: '300' }).result).toBe(3);
    expect(sofa({ urineOutput: '450' }).result).toBe(3);
    expect(sofa({ urineOutput: '150' }).result).toBe(4);
    expect(sofa({ urineOutput: '1000' }).result).toBe(0);
    expect(sofa({ urineOutput: '300' }).status).toBe('danger');
  });

  it('takes the worse of the creatinine and urine output scores', () => {
    expect(sofa({ creatinine: '4.0', urineOutput: '1000' }).result).toBe(3);
    expect(sofa({ creatinine: '2.5', urineOutput: '150' }).result).toBe(4);
  });

  it('gives respiratory scores of 3 and 4 only with respiratory support', () => {
    expect(sofa({ pao2: '60', fio2: '50' }).result).toBe(2); // P/F 120
    expect(sofa({ pao2: '60', fio2: '50', respiratorySupport: true }).result).toBe(3);
    expect(sofa({ pao2: '45', fio2: '60', respiratorySupport: true }).result).toBe(4); // P/F 75
  });

  it('uses the published µmol/L bands for bilirubin and creatinine', () => {
    expect(sofa({ bilirubin: '33', bilirubinUnit: 'umol/L' }).result).toBe(2); // 1.93 mg/dL would score 1
    expect(sofa({ bilirubin: '19', bilirubinUnit: 'umol/L' }).result).toBe(0);
    expect(sofa({ creatinine: '171', creatinineUnit: 'umol/L' }).result).toBe(2); // 1.93 mg/dL would score 1
    expect(sofa({ creatinine: '109', creatinineUnit: 'umol/L' }).result).toBe(0);
  });

  it('accepts PaO₂ in kPa', () => {
    expect(sofa({ pao2: '12.7', pao2Unit: 'kPa' }).result).toBe(0);
    expect(sofa({ pao2: '8', pao2Unit: 'kPa', fio2: '40' }).result).toBe(2); // 60 mmHg / 0.4 = 150, no support
  });
});

describe('Framingham general CVD risk (D\'Agostino 2008)', () => {
  // Hand-worked from the published coefficients: see the formula on the Info tab.
  it('man 55, TC 213, HDL 50, SBP 120 untreated, non-smoker, no diabetes -> 10.2%', () => {
    const r = calc(framinghamConfig, { sex: 'male', age: '55', totalCholesterol: '213', hdlCholesterol: '50', systolicBP: '120' });
    expect(r.result).toBeCloseTo(10.2, 1);
    expect(r.status).toBe('warning');
  });

  it('woman 61, TC 180, HDL 47, SBP 124 treated, smoker -> 13.8%', () => {
    const r = calc(framinghamConfig, {
      sex: 'female', age: '61', totalCholesterol: '180', hdlCholesterol: '47', systolicBP: '124', treatedBP: true, smoker: true,
    });
    expect(r.result).toBeCloseTo(13.8, 1);
  });

  it('accepts cholesterol in mmol/L', () => {
    const r = calc(framinghamConfig, {
      sex: 'male', age: '55', totalCholesterol: '5.508', totalCholesterolUnit: 'mmol/L',
      hdlCholesterol: '1.293', hdlCholesterolUnit: 'mmol/L', systolicBP: '120',
    });
    expect(r.result).toBeCloseTo(10.2, 1);
  });

  it('requires total cholesterol instead of scoring a blank as low (was 26%)', () => {
    expect(run(framinghamConfig, { sex: 'male', age: '55', hdlCholesterol: '45', systolicBP: '140', smoker: true }).ok).toBe(false);
  });

  it('rejects ages outside the 30–74 derivation range', () => {
    const base = { sex: 'male', totalCholesterol: '200', hdlCholesterol: '50', systolicBP: '120' };
    expect(run(framinghamConfig, { ...base, age: '75' }).ok).toBe(false);
    expect(run(framinghamConfig, { ...base, age: '29' }).ok).toBe(false);
  });
});

describe('Weight-based infusion', () => {
  it('flags a rate that suggests a unit mix-up', () => {
    const r = calc(infusionRateConfig, { dose: '5', doseUnit: 'mg/kg/min', weight: '70', concentration: '1.6' });
    expect(r.result).toBeGreaterThan(10000);
    expect(r.status).toBe('warning');
    expect(r.interpretation).toContain('unusually high');
  });

  it('defaults to µg/kg/min, the usual unit for vasoactive drugs', () => {
    expect(calc(infusionRateConfig, { dose: '5', weight: '70', concentration: '1.6' }).result).toBeCloseTo(13.1, 1);
  });
});

describe('CURB-65 urea', () => {
  const base = { respiratoryRate: '20', systolicBP: '120', diastolicBP: '80', age: '50' };
  it('scores urea above 7 mmol/L, or BUN above 19 mg/dL', () => {
    expect(calc(curb65Config, { ...base, urea: '7', ureaUnit: 'mmol/L' }).result).toBe(0);
    expect(calc(curb65Config, { ...base, urea: '7.1', ureaUnit: 'mmol/L' }).result).toBe(1);
    expect(calc(curb65Config, { ...base, urea: '19', ureaUnit: 'mg/dL' }).result).toBe(0);
    expect(calc(curb65Config, { ...base, urea: '20', ureaUnit: 'mg/dL' }).result).toBe(1);
  });
});

describe('SI units', () => {
  it('Child-Pugh uses the published bilirubin bands of 34 and 50 µmol/L', () => {
    const base = { albumin: '40', albuminUnit: 'g/L', inr: '1.0', ascites: 'none', encephalopathy: 'none', bilirubinUnit: 'umol/L' };
    expect(calc(childPughConfig, { ...base, bilirubin: '33' }).result).toBe(5);
    expect(calc(childPughConfig, { ...base, bilirubin: '34' }).result).toBe(6);
    expect(calc(childPughConfig, { ...base, bilirubin: '51' }).result).toBe(7);
  });

  it('corrected calcium in mmol/L: Ca + 0.02 × (40 − albumin g/L)', () => {
    const r = calc(correctedCalciumConfig, { totalCalcium: '2.0', totalCalciumUnit: 'mmol/L', albumin: '25', albuminUnit: 'g/L' });
    expect(r.result).toBeCloseTo(2.3, 2);
    expect(r.resultUnit).toBe('mmol/L');
  });

  it('Friedewald in mmol/L: TC − HDL − TG/2.2', () => {
    const r = calc(friedewaldConfig, {
      totalCholesterol: '5.2', totalCholesterolUnit: 'mmol/L', hdl: '1.3', hdlUnit: 'mmol/L', triglycerides: '1.7', triglyceridesUnit: 'mmol/L',
    });
    expect(r.result).toBeCloseTo(3.13, 1);
    expect(r.resultUnit).toBe('mmol/L');
  });

  it('Friedewald refuses triglycerides above 4.5 mmol/L (400 mg/dL)', () => {
    expect(run(friedewaldConfig, {
      totalCholesterol: '5.2', totalCholesterolUnit: 'mmol/L', hdl: '1.3', hdlUnit: 'mmol/L', triglycerides: '5', triglyceridesUnit: 'mmol/L',
    }).ok).toBe(false);
  });

  it('alveolar gas in kPa', () => {
    const r = calc(alveolarGasConfig, { fio2: '0.21', paco2: '5.33', paco2Unit: 'kPa' });
    expect(r.result).toBeCloseTo(13.3, 1);
    expect(r.resultUnit).toBe('kPa');
  });

  it('FENa with urine creatinine in mmol/L and serum creatinine in µmol/L', () => {
    // 100 mg/dL = 8.84 mmol/L; 2 mg/dL = 176.8 µmol/L
    const r = calc(fenConfig, {
      urineSodium: '40', serumSodium: '140',
      urineCreatinine: '8.84', urineCreatinineUnit: 'mmol/L', serumCreatinine: '176.8', serumCreatinineUnit: 'umol/L',
    });
    expect(r.result).toBeCloseTo(0.6, 2);
  });
});
