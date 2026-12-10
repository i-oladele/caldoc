import { CALCULATORS } from '@/calculators';
import { CATEGORIES, type Category } from '@/calculators/types';

/** What the home and favourites lists show for each calculator. */
export interface Calculation {
  id: string;
  name: string;
  description: string;
  category: Category;
}

export const CALCULATIONS: Calculation[] = Object.values(CALCULATORS).map(({ id, name, description, category }) => ({
  id,
  name,
  description,
  category,
}));

/** The specialty's display name, e.g. 'Critical care'. */
export const categoryName = (category: Category) => CATEGORIES[category];
