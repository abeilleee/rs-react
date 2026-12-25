import { CATEGORY_MAP } from '@/constants';
import { type Category, type Product, type RawCategory } from '@/types';

const toCategory = (raw: RawCategory): Category => CATEGORY_MAP[raw];

export const mapProducts = (products: Product[]): Map<string, Product[]> => {
  return products.reduce((acc, product) => {
    const category = toCategory(product.category as RawCategory);
    acc.set(category, [...(acc.get(category) || []), product]);

    return acc;
  }, new Map());
};
