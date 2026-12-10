import { categoryName, type Calculation } from '@/data/calculations';

/** Calculators whose name, description or specialty contains the query (case-insensitive), sorted by name. */
export function searchCalculations(calculations: readonly Calculation[], query: string): Calculation[] {
  const needle = query.trim().toLowerCase();
  return calculations
    .filter(calc =>
      !needle ||
      calc.name.toLowerCase().includes(needle) ||
      calc.description.toLowerCase().includes(needle) ||
      calc.category.toLowerCase().includes(needle) ||
      categoryName(calc.category).toLowerCase().includes(needle),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
}
