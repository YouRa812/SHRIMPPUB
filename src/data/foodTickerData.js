import { menuCategories } from './fullMenuData.js';

const featuredDishes = [
  ['classic_shrimps', 'cs-3'],
  ['tiger_shrimps', 'ts-4'],
  ['mussels', 'm-5'],
  ['tiger_shrimps', 'ts-6'],
  ['mains_sides_sauces', 'main-2'],
  ['octopus_vongole', 'oct-5'],
  ['mussels', 'm-bivalve-4'],
  ['hot_snacks', 'hs-4'],
  ['octopus_vongole', 'oct-2'],
  ['sausages_ribs_wings', 'saus-2'],
  ['octopus_vongole', 'von-2'],
  ['sausages_ribs_wings', 'wing-3'],
  ['hot_snacks', 'hs-10'],
  ['octopus_vongole', 'oct-1'],
  ['hot_snacks', 'hs-5'],
];

export const foodTickerDishes = featuredDishes.map(([menuCategoryId, menuItemId], index) => {
  const category = menuCategories.find(({ id }) => id === menuCategoryId);
  const { name, image } = category.items.find(({ id }) => id === menuItemId);

  return { id: `food-${index + 1}`, menuCategoryId, menuItemId, name, image };
});
