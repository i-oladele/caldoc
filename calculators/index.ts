/**
 * Every calculator the app can open, keyed by id. The home and favourites lists come from
 * data/calculations.ts; tests/registry.test.ts checks that the two stay in step.
 * APACHE II (critical-care/apache-ii.ts) is left out until its scoring has been verified.
 */
import type { CalculatorConfig } from './types';

import { abiConfig } from './cardiology/abi';
import { cardiacOutputConfig } from './cardiology/cardiac-output';
import { cha2ds2Config } from './cardiology/cha2ds2';
import { cha2ds2VascConfig } from './cardiology/cha2ds2-vasc';
import { framinghamConfig } from './cardiology/framingham';
import { friedewaldConfig } from './cardiology/friedewald';
import { mapConfig } from './cardiology/map';
import { qtcConfig } from './cardiology/qtc';
import { reynoldsConfig } from './cardiology/reynolds';
import { estimatedBloodLossConfig } from './critical-care/estimated-blood-loss';
import { lactateClearanceConfig } from './critical-care/lactate-clearance';
import { shockIndexConfig } from './critical-care/shock-index';
import { sofaConfig } from './critical-care/sofa';
import { glasgowBlatchfordConfig } from './gastroenterology/glasgow-blatchford';
import { bmiConfig } from './general/bmi';
import { bsaConfig } from './general/bsa';
import { estimatedBloodVolumeConfig } from './general/estimated-blood-volume';
import { ibwConfig } from './general/ibw';
import { hematocritConfig } from './hematology/hematocrit';
import { wellsDvtConfig } from './hematology/wells-dvt';
import { childPughConfig } from './hepatology/child-pugh';
import { meldConfig } from './hepatology/meld';
import { anionGapConfig } from './metabolism/anion-gap';
import { correctedAnionGapConfig } from './metabolism/corrected-anion-gap';
import { correctedCalciumConfig } from './metabolism/corrected-calcium';
import { serumOsmolalityConfig } from './metabolism/serum-osmolality';
import { transferrinSaturationConfig } from './metabolism/transferrin-saturation';
import { creatinineClearanceConfig } from './nephrology/creatinine-clearance';
import { egfrConfig } from './nephrology/egfr';
import { fenConfig } from './nephrology/fen';
import { trpConfig } from './nephrology/trp';
import { gcsConfig } from './neurology/gcs';
import { gestationalAgeConfig } from './obstetrics/gestational-age';
import { apgarConfig } from './pediatrics/apgar';
import { bmiPercentileConfig } from './pediatrics/bmi-percentile';
import { childDoseConfig } from './pediatrics/child-dose';
import { pediatricGcsConfig } from './pediatrics/pediatric-gcs';
import { gravityInfusionConfig } from './pharmacology/gravity-infusion';
import { infusionRateConfig } from './pharmacology/infusion-rate';
import { naranjoConfig } from './pharmacology/naranjo';
import { ahiConfig } from './respiratory/ahi';
import { alveolarGasConfig } from './respiratory/alveolar-gas';
import { bloodOxygenConfig } from './respiratory/blood-oxygen';
import { curb65Config } from './respiratory/curb65';
import { oxygenationIndexConfig } from './respiratory/oxygenation-index';
import { p50Config } from './respiratory/p50';
import { tidalVolumeConfig } from './respiratory/tidal-volume';
import { alvaradoConfig } from './surgery/alvarado';

const CALCULATOR_LIST: CalculatorConfig[] = [
  abiConfig,
  cardiacOutputConfig,
  cha2ds2Config,
  cha2ds2VascConfig,
  framinghamConfig,
  friedewaldConfig,
  mapConfig,
  qtcConfig,
  reynoldsConfig,
  estimatedBloodLossConfig,
  lactateClearanceConfig,
  shockIndexConfig,
  sofaConfig,
  glasgowBlatchfordConfig,
  bmiConfig,
  bsaConfig,
  estimatedBloodVolumeConfig,
  ibwConfig,
  hematocritConfig,
  wellsDvtConfig,
  childPughConfig,
  meldConfig,
  anionGapConfig,
  correctedAnionGapConfig,
  correctedCalciumConfig,
  serumOsmolalityConfig,
  transferrinSaturationConfig,
  creatinineClearanceConfig,
  egfrConfig,
  fenConfig,
  trpConfig,
  gcsConfig,
  gestationalAgeConfig,
  apgarConfig,
  bmiPercentileConfig,
  childDoseConfig,
  pediatricGcsConfig,
  gravityInfusionConfig,
  infusionRateConfig,
  naranjoConfig,
  ahiConfig,
  alveolarGasConfig,
  bloodOxygenConfig,
  curb65Config,
  oxygenationIndexConfig,
  p50Config,
  tidalVolumeConfig,
  alvaradoConfig,
];

export const CALCULATORS: Readonly<Record<string, CalculatorConfig>> = Object.fromEntries(
  CALCULATOR_LIST.map(config => [config.id, config]),
);

export function getCalculator(id: string): CalculatorConfig | undefined {
  return Object.prototype.hasOwnProperty.call(CALCULATORS, id) ? CALCULATORS[id] : undefined;
}
