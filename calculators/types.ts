export interface InputField {
  id: string;
  label: string;
  type: 'number' | 'select' | 'radio' | 'checkbox' | 'date';
  placeholder?: string;
  required?: boolean | string;
  options?: { label: string; value: string }[];
  min?: number | string;
  max?: number | string;
  step?: number;
  unit?: string;
  keyboardType?: 'numeric' | 'decimal-pad' | 'number-pad' | 'default';
  /** Pre-filled value; a function is called each time the form is opened or reset (e.g. today's date). */
  defaultValue?: string | boolean | (() => string | boolean);
}

export type CalculatorValues = Record<string, string | boolean>;

export type CalculationStatus = 'success' | 'warning' | 'danger';

export interface CalculationResult {
  result: number;
  interpretation: string;
  status?: CalculationStatus;
}

export interface CalculatorConfig {
  id: string;
  name: string;
  description: string;
  category: string;
  fields: InputField[];
  validate: (values: CalculatorValues) => Record<string, string> | string | null;
  calculate: (values: CalculatorValues) => CalculationResult;
  formula?: string;
  references?: string[];
  resultUnit: string;
}
