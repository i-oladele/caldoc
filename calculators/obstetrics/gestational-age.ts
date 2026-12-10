import { CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { DAY_MS, formatLongDate, localIsoDate, parseIsoDate } from '@/utils/dates';

/** Naegele's rule: the estimated due date is 280 days (40 weeks) after the LMP. */
const PREGNANCY_DAYS = 280;
/** Beyond 44 weeks the dates are almost certainly mistyped rather than an ongoing pregnancy. */
const MAX_PLAUSIBLE_DAYS = 44 * 7;

const weeksAndDays = (days: number) => {
  const weeks = Math.floor(days / 7);
  const rest = days % 7;
  return `${weeks} week${weeks === 1 ? '' : 's'} and ${rest} day${rest === 1 ? '' : 's'}`;
};

const trimesterFor = (weeks: number) => {
  if (weeks < 13) return 'First trimester (0–12 weeks)';
  if (weeks < 28) return 'Second trimester (13–27 weeks)';
  return 'Third trimester (28+ weeks)';
};

export const gestationalAgeConfig: CalculatorConfig = {
  id: 'gestational-age',
  name: 'Gestational Age Calculator',
  description: 'Calculates gestational age, estimated due date, and pregnancy progress based on the last menstrual period (LMP) and current date.',
  category: 'obstetrics',
  fields: [
    {
      id: 'lmpDate',
      label: 'First day of last menstrual period (LMP)',
      type: 'date',
      placeholder: 'Select LMP date',
    },
    {
      id: 'currentDate',
      label: 'Date of assessment',
      type: 'date',
      placeholder: 'Select date',
      defaultValue: () => localIsoDate(),
    },
  ],
  validate: (values: CalculatorValues) => {
    const errors: Record<string, string> = {};
    const lmp = parseIsoDate(values.lmpDate);
    const current = parseIsoDate(values.currentDate);

    if (lmp === null) errors.lmpDate = 'Select the first day of the last menstrual period';
    if (current === null) errors.currentDate = 'Select the date of assessment';

    if (lmp !== null && current !== null) {
      const days = Math.round((current - lmp) / DAY_MS);
      if (days <= 0) {
        errors.lmpDate = 'The LMP must be before the date of assessment';
      } else if (days > MAX_PLAUSIBLE_DAYS) {
        errors.lmpDate = 'The LMP is more than 44 weeks before the date of assessment; check the dates';
      }
    }

    return Object.keys(errors).length > 0 ? errors : null;
  },
  calculate: (values: CalculatorValues) => {
    const lmp = parseIsoDate(values.lmpDate) as number;
    const current = parseIsoDate(values.currentDate) as number;
    const days = Math.round((current - lmp) / DAY_MS);
    const weeks = Math.floor(days / 7);
    const edd = lmp + PREGNANCY_DAYS * DAY_MS;
    const daysToEdd = PREGNANCY_DAYS - days;

    const timing = daysToEdd >= 0
      ? `Time to due date: ${weeksAndDays(daysToEdd)}`
      : `Past the due date by ${weeksAndDays(-daysToEdd)}`;

    return {
      result: weeks,
      interpretation: [
        `Gestational age: ${weeksAndDays(days)}`,
        `Estimated due date: ${formatLongDate(edd)}`,
        `Trimester: ${trimesterFor(weeks)}`,
        timing,
      ].join('\n\n'),
    };
  },
  formula: 'GA = (date of assessment − LMP) ÷ 7\nEDD = LMP + 280 days (Naegele\'s rule)',
  references: [
    'American College of Obstetricians and Gynecologists. Committee Opinion No 700: Methods for Estimating the Due Date. Obstet Gynecol. 2017;129(5):e150-e154.'
  ],
  resultUnit: 'weeks'
};
