/**
 * Every calculator the app offers, keyed by id; the home and favourites lists are built from it.
 * Left out until they have been checked against their primary sources:
 * - APACHE II (critical-care/apache-ii.ts): scoring not yet verified;
 * - P50 (respiratory/p50.ts): the published single-sample method (Lichtman 1976, Severinghaus
 *   1979) uses venous blood standardised to pH 7.4, and its constants could not be checked.
 */
import type { CalculatorConfig } from './types';

import { abiConfig } from './cardiology/abi';
import { bpGradeConfig } from './cardiology/bp-grade';
import { cardiacOutputConfig } from './cardiology/cardiac-output';
import { cha2ds2Config } from './cardiology/cha2ds2';
import { cha2ds2VascConfig } from './cardiology/cha2ds2-vasc';
import { ecgLvhConfig } from './cardiology/ecg-lvh';
import { framinghamConfig } from './cardiology/framingham';
import { friedewaldConfig } from './cardiology/friedewald';
import { hasBledConfig } from './cardiology/has-bled';
import { heartScoreConfig } from './cardiology/heart-score';
import { lvMassConfig } from './cardiology/lv-mass';
import { mapConfig } from './cardiology/map';
import { qtcConfig } from './cardiology/qtc';
import { reynoldsConfig } from './cardiology/reynolds';
import { timiNstemiConfig } from './cardiology/timi-nstemi';
import { allowableBloodLossConfig } from './critical-care/allowable-blood-loss';
import { estimatedBloodLossConfig } from './critical-care/estimated-blood-loss';
import { lactateClearanceConfig } from './critical-care/lactate-clearance';
import { news2Config } from './critical-care/news2';
import { shockIndexConfig } from './critical-care/shock-index';
import { sofaConfig } from './critical-care/sofa';
import { bisapConfig } from './gastroenterology/bisap';
import { glasgowBlatchfordConfig } from './gastroenterology/glasgow-blatchford';
import { bmiConfig } from './general/bmi';
import { bsaConfig } from './general/bsa';
import { estimatedBloodVolumeConfig } from './general/estimated-blood-volume';
import { ibwConfig } from './general/ibw';
import { waistRatioConfig } from './general/waist-ratio';
import { anaemiaSeverityConfig } from './hematology/anaemia-severity';
import { genotypeInheritanceConfig } from './hematology/genotype-inheritance';
import { hematocritConfig } from './hematology/hematocrit';
import { hydroxyureaConfig } from './hematology/hydroxyurea';
import { ironDeficitConfig } from './hematology/iron-deficit';
import { mentzerConfig } from './hematology/mentzer';
import { neutrophilCountConfig } from './hematology/neutrophil-count';
import { redCellIndicesConfig } from './hematology/red-cell-indices';
import { reticulocyteIndexConfig } from './hematology/reticulocyte-index';
import { wellsDvtConfig } from './hematology/wells-dvt';
import { acetylcysteineConfig } from './hepatology/acetylcysteine';
import { apriConfig } from './hepatology/apri';
import { childPughConfig } from './hepatology/child-pugh';
import { fib4Config } from './hepatology/fib-4';
import { gprConfig } from './hepatology/gpr';
import { maddreyConfig } from './hepatology/maddrey';
import { meldConfig } from './hepatology/meld';
import { saagConfig } from './hepatology/saag';
import { artemetherLumefantrineConfig } from './infectious/artemether-lumefantrine';
import { artesunateAmodiaquineConfig } from './infectious/artesunate-amodiaquine';
import { artesunateDoseConfig } from './infectious/artesunate-dose';
import { centorConfig } from './infectious/centor';
import { dakarTetanusConfig } from './infectious/dakar-tetanus';
import { dihydroartemisininPiperaquineConfig } from './infectious/dihydroartemisinin-piperaquine';
import { dukeCriteriaConfig } from './infectious/duke-criteria';
import { jonesCriteriaConfig } from './infectious/jones-criteria';
import { malariaParasiteDensityConfig } from './infectious/malaria-parasite-density';
import { qsofaConfig } from './infectious/qsofa';
import { quinineDoseConfig } from './infectious/quinine-dose';
import { rabiesImmunoglobulinConfig } from './infectious/rabies-immunoglobulin';
import { severeMalariaConfig } from './infectious/severe-malaria';
import { sirsConfig } from './infectious/sirs';
import { tbSymptomScreenConfig } from './infectious/tb-symptom-screen';
import { whoRehydrationConfig } from './infectious/who-rehydration';
import { anionGapConfig } from './metabolism/anion-gap';
import { correctedAnionGapConfig } from './metabolism/corrected-anion-gap';
import { correctedCalciumConfig } from './metabolism/corrected-calcium';
import { correctedSodiumConfig } from './metabolism/corrected-sodium';
import { estimatedAverageGlucoseConfig } from './metabolism/estimated-average-glucose';
import { findriscConfig } from './metabolism/findrisc';
import { freeWaterDeficitConfig } from './metabolism/free-water-deficit';
import { serumOsmolalityConfig } from './metabolism/serum-osmolality';
import { sodiumChangeConfig } from './metabolism/sodium-change';
import { transferrinSaturationConfig } from './metabolism/transferrin-saturation';
import { wintersConfig } from './metabolism/winters';
import { ckdStageConfig } from './nephrology/ckd-stage';
import { creatinineClearanceConfig } from './nephrology/creatinine-clearance';
import { egfrConfig } from './nephrology/egfr';
import { fenConfig } from './nephrology/fen';
import { kdigoAkiConfig } from './nephrology/kdigo-aki';
import { ktVConfig } from './nephrology/kt-v';
import { trpConfig } from './nephrology/trp';
import { abcd2Config } from './neurology/abcd2';
import { gcsConfig } from './neurology/gcs';
import { ichScoreConfig } from './neurology/ich-score';
import { nihssConfig } from './neurology/nihss';
import { sirirajConfig } from './neurology/siriraj';
import { amnioticFluidIndexConfig } from './obstetrics/amniotic-fluid-index';
import { biophysicalProfileConfig } from './obstetrics/biophysical-profile';
import { bishopConfig } from './obstetrics/bishop';
import { dareConfig } from './obstetrics/dare';
import { flammVbacConfig } from './obstetrics/flamm-vbac';
import { gestationalAgeConfig } from './obstetrics/gestational-age';
import { gestationalDiabetesConfig } from './obstetrics/gestational-diabetes';
import { hadlockConfig } from './obstetrics/hadlock';
import { johnsonConfig } from './obstetrics/johnson';
import { minipiersConfig } from './obstetrics/minipiers';
import { obstetricShockIndexConfig } from './obstetrics/obstetric-shock-index';
import { preeclampsiaAspirinConfig } from './obstetrics/preeclampsia-aspirin';
import { robsonConfig } from './obstetrics/robson';
import { apgarConfig } from './pediatrics/apgar';
import { bedsideSchwartzConfig } from './pediatrics/bedside-schwartz';
import { blantyreConfig } from './pediatrics/blantyre';
import { bmiPercentileConfig } from './pediatrics/bmi-percentile';
import { childDoseConfig } from './pediatrics/child-dose';
import { childhoodPneumoniaConfig } from './pediatrics/childhood-pneumonia';
import { downesConfig } from './pediatrics/downes';
import { ettSizeConfig } from './pediatrics/ett-size';
import { exchangeTransfusionConfig } from './pediatrics/exchange-transfusion';
import { glucoseInfusionRateConfig } from './pediatrics/glucose-infusion-rate';
import { maintenanceFluidsConfig } from './pediatrics/maintenance-fluids';
import { muacConfig } from './pediatrics/muac';
import { newBallardConfig } from './pediatrics/new-ballard';
import { pediatricGcsConfig } from './pediatrics/pediatric-gcs';
import { pediatricTransfusionConfig } from './pediatrics/pediatric-transfusion';
import { resomalConfig } from './pediatrics/resomal';
import { silvermanAndersenConfig } from './pediatrics/silverman-andersen';
import { therapeuticFeedsConfig } from './pediatrics/therapeutic-feeds';
import { thompsonHieConfig } from './pediatrics/thompson-hie';
import { weightByAgeConfig } from './pediatrics/weight-by-age';
import { dilutionConfig } from './pharmacology/dilution';
import { gravityInfusionConfig } from './pharmacology/gravity-infusion';
import { infusionRateConfig } from './pharmacology/infusion-rate';
import { naranjoConfig } from './pharmacology/naranjo';
import { steroidConversionConfig } from './pharmacology/steroid-conversion';
import { weightBasedDoseConfig } from './pharmacology/weight-based-dose';
import { auditCConfig } from './psychiatry/audit-c';
import { gad7Config } from './psychiatry/gad-7';
import { phq9Config } from './psychiatry/phq-9';
import { ahiConfig } from './respiratory/ahi';
import { alveolarGasConfig } from './respiratory/alveolar-gas';
import { bloodOxygenConfig } from './respiratory/blood-oxygen';
import { crb65Config } from './respiratory/crb65';
import { curb65Config } from './respiratory/curb65';
import { oxygenCylinderConfig } from './respiratory/oxygen-cylinder';
import { oxygenationIndexConfig } from './respiratory/oxygenation-index';
import { packYearsConfig } from './respiratory/pack-years';
import { peakFlowConfig } from './respiratory/peak-flow';
import { percConfig } from './respiratory/perc';
import { pfRatioConfig } from './respiratory/pf-ratio';
import { stopBangConfig } from './respiratory/stop-bang';
import { tidalVolumeConfig } from './respiratory/tidal-volume';
import { wellsPeConfig } from './respiratory/wells-pe';
import { alvaradoConfig } from './surgery/alvarado';
import { ipssConfig } from './surgery/ipss';
import { kampalaTraumaConfig } from './surgery/kampala-trauma';
import { localAnaestheticConfig } from './surgery/local-anaesthetic';
import { mannheimConfig } from './surgery/mannheim';
import { parklandConfig } from './surgery/parkland';
import { rcriConfig } from './surgery/rcri';
import { revisedBauxConfig } from './surgery/revised-baux';
import { sinbadConfig } from './surgery/sinbad';

const CALCULATOR_LIST: CalculatorConfig[] = [
  abiConfig,
  bpGradeConfig,
  cardiacOutputConfig,
  cha2ds2Config,
  cha2ds2VascConfig,
  ecgLvhConfig,
  framinghamConfig,
  friedewaldConfig,
  hasBledConfig,
  heartScoreConfig,
  lvMassConfig,
  mapConfig,
  qtcConfig,
  reynoldsConfig,
  timiNstemiConfig,
  allowableBloodLossConfig,
  estimatedBloodLossConfig,
  lactateClearanceConfig,
  news2Config,
  shockIndexConfig,
  sofaConfig,
  bisapConfig,
  glasgowBlatchfordConfig,
  bmiConfig,
  bsaConfig,
  estimatedBloodVolumeConfig,
  ibwConfig,
  waistRatioConfig,
  anaemiaSeverityConfig,
  genotypeInheritanceConfig,
  hematocritConfig,
  hydroxyureaConfig,
  ironDeficitConfig,
  mentzerConfig,
  neutrophilCountConfig,
  redCellIndicesConfig,
  reticulocyteIndexConfig,
  wellsDvtConfig,
  acetylcysteineConfig,
  apriConfig,
  childPughConfig,
  fib4Config,
  gprConfig,
  maddreyConfig,
  meldConfig,
  saagConfig,
  artemetherLumefantrineConfig,
  artesunateAmodiaquineConfig,
  artesunateDoseConfig,
  centorConfig,
  dakarTetanusConfig,
  dihydroartemisininPiperaquineConfig,
  dukeCriteriaConfig,
  jonesCriteriaConfig,
  malariaParasiteDensityConfig,
  qsofaConfig,
  quinineDoseConfig,
  rabiesImmunoglobulinConfig,
  severeMalariaConfig,
  sirsConfig,
  tbSymptomScreenConfig,
  whoRehydrationConfig,
  anionGapConfig,
  correctedAnionGapConfig,
  correctedCalciumConfig,
  correctedSodiumConfig,
  estimatedAverageGlucoseConfig,
  findriscConfig,
  freeWaterDeficitConfig,
  serumOsmolalityConfig,
  sodiumChangeConfig,
  transferrinSaturationConfig,
  wintersConfig,
  ckdStageConfig,
  creatinineClearanceConfig,
  egfrConfig,
  fenConfig,
  kdigoAkiConfig,
  ktVConfig,
  trpConfig,
  abcd2Config,
  gcsConfig,
  ichScoreConfig,
  nihssConfig,
  sirirajConfig,
  amnioticFluidIndexConfig,
  biophysicalProfileConfig,
  bishopConfig,
  dareConfig,
  flammVbacConfig,
  gestationalAgeConfig,
  gestationalDiabetesConfig,
  hadlockConfig,
  johnsonConfig,
  minipiersConfig,
  obstetricShockIndexConfig,
  preeclampsiaAspirinConfig,
  robsonConfig,
  apgarConfig,
  bedsideSchwartzConfig,
  blantyreConfig,
  bmiPercentileConfig,
  childDoseConfig,
  childhoodPneumoniaConfig,
  downesConfig,
  ettSizeConfig,
  exchangeTransfusionConfig,
  glucoseInfusionRateConfig,
  maintenanceFluidsConfig,
  muacConfig,
  newBallardConfig,
  pediatricGcsConfig,
  pediatricTransfusionConfig,
  resomalConfig,
  silvermanAndersenConfig,
  therapeuticFeedsConfig,
  thompsonHieConfig,
  weightByAgeConfig,
  dilutionConfig,
  gravityInfusionConfig,
  infusionRateConfig,
  naranjoConfig,
  steroidConversionConfig,
  weightBasedDoseConfig,
  auditCConfig,
  gad7Config,
  phq9Config,
  ahiConfig,
  alveolarGasConfig,
  bloodOxygenConfig,
  crb65Config,
  curb65Config,
  oxygenCylinderConfig,
  oxygenationIndexConfig,
  packYearsConfig,
  peakFlowConfig,
  percConfig,
  pfRatioConfig,
  stopBangConfig,
  tidalVolumeConfig,
  wellsPeConfig,
  alvaradoConfig,
  ipssConfig,
  kampalaTraumaConfig,
  localAnaestheticConfig,
  mannheimConfig,
  parklandConfig,
  rcriConfig,
  revisedBauxConfig,
  sinbadConfig,
];

export const CALCULATORS: Readonly<Record<string, CalculatorConfig>> = Object.fromEntries(
  CALCULATOR_LIST.map(config => [config.id, config]),
);

export function getCalculator(id: string): CalculatorConfig | undefined {
  return Object.prototype.hasOwnProperty.call(CALCULATORS, id) ? CALCULATORS[id] : undefined;
}
