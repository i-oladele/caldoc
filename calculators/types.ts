/** A unit a number can be entered in. */
export interface UnitOption {
  /** Stored in the form values under `${fieldId}Unit`, e.g. 'umol/L'. */
  value: string;
  /** Shown to the user, e.g. 'µmol/L'. */
  label: string;
  /** Multiply a value in this unit by this factor to get the base unit (1 for the base unit). */
  factor: number;
}

export interface InputField {
  id: string;
  label: string;
  type: 'number' | 'select' | 'radio' | 'checkbox' | 'date';
  /** A short explanation shown under the label. */
  hint?: string;
  placeholder?: string;
  /**
   * Number, select, radio and date fields must be filled in unless this is false.
   * Checkboxes are never required (unticked means "no").
   */
  required?: boolean;
  options?: { label: string; value: string }[];
  /** Smallest plausible value, in the base unit. Anything lower is rejected. */
  min?: number;
  /** Largest plausible value, in the base unit. Anything higher is rejected. */
  max?: number;
  /** The unit shown after a number field when it has only one unit. */
  unit?: string;
  /**
   * Units the user can choose between; the first is selected by default. Values are converted to
   * the base unit (the one with factor 1) before the calculator sees them, and min and max are
   * in the base unit.
   */
  units?: UnitOption[];
  keyboardType?: 'numeric' | 'decimal-pad' | 'number-pad' | 'default';
  /** Pre-filled value; a function is called each time the form is opened or reset (e.g. today's date). */
  defaultValue?: string | boolean | (() => string | boolean);
}

export type CalculatorValues = Record<string, string | boolean>;

export type CalculationStatus = 'success' | 'warning' | 'danger';

export interface CalculationResult {
  result: number;
  /** A key line shown in bold above the interpretation. */
  headline?: string;
  interpretation: string;
  status?: CalculationStatus;
  /** The result's unit when it depends on the inputs (e.g. mmol/L when SI units were entered). */
  resultUnit?: string;
}

export interface CalculatorConfig {
  id: string;
  name: string;
  description: string;
  category: Category;
  fields: InputField[];
  /**
   * Checks that involve more than one field. Runs only after every field has passed its own
   * checks (required, a number, within min and max), with numbers already in their base units.
   */
  validate?: (values: CalculatorValues) => Record<string, string> | string | null;
  /** Runs only on values that passed validation, with numbers in their base units. */
  calculate: (values: CalculatorValues) => CalculationResult;
  formula?: string;
  references: string[];
  resultUnit: string;
}

export const CATEGORIES = {
  cardiology: 'Cardiology',
  'critical-care': 'Critical care',
  gastroenterology: 'Gastroenterology',
  general: 'General',
  hematology: 'Haematology',
  hepatology: 'Hepatology',
  infectious: 'Infectious disease',
  metabolism: 'Metabolism',
  nephrology: 'Nephrology',
  neurology: 'Neurology',
  obstetrics: 'Obstetrics',
  pediatrics: 'Paediatrics',
  pharmacology: 'Pharmacology',
  psychiatry: 'Mental health',
  respiratory: 'Respiratory',
  surgery: 'Surgery',
} as const;

/** A specialty; also the folder under calculators/ that holds the calculator's file. */
export type Category = keyof typeof CATEGORIES;
