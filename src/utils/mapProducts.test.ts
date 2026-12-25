import { CATEGORY_MAP } from '@/constants';
import type { Product, RawCategory } from '@/types';
import { mapProducts } from './mapProducts';

const makeProduct = (id: number, category: RawCategory, title = `Product ${id}`): Product => ({
  id,
  title,
  price: 10,
  description: 'desc',
  category,
  image: 'img.png',
});

describe('mapProducts', () => {
  it('returns an empty map for an empty list', () => {
    const result = mapProducts([]);
    expect(result.size).toBe(0);
  });

  it('groups products by mapped category', () => {
    const rawA = Object.keys(CATEGORY_MAP)[0] as RawCategory;
    const rawB = Object.keys(CATEGORY_MAP)[1] as RawCategory;

    const a1 = makeProduct(1, rawA);
    const a2 = makeProduct(2, rawA);
    const b1 = makeProduct(3, rawB);

    const result = mapProducts([a1, a2, b1]);

    expect(result.get(CATEGORY_MAP[rawA])).toEqual([a1, a2]);
    expect(result.get(CATEGORY_MAP[rawB])).toEqual([b1]);
  });

  it('preserves insertion order within a category', () => {
    const raw = Object.keys(CATEGORY_MAP)[0] as RawCategory;
    const p1 = makeProduct(1, raw, 'First');
    const p2 = makeProduct(2, raw, 'Second');
    const p3 = makeProduct(3, raw, 'Third');

    const result = mapProducts([p1, p2, p3]);

    expect(result.get(CATEGORY_MAP[raw])).toEqual([p1, p2, p3]);
  });

  it('creates a separate entry per category', () => {
    const raws = Object.keys(CATEGORY_MAP) as RawCategory[];

    const products = raws.map((raw, i) => makeProduct(i + 1, raw));
    const result = mapProducts(products);

    expect(result.size).toBe(raws.length);
    for (const raw of raws) {
      expect(result.has(CATEGORY_MAP[raw])).toBe(true);
    }
  });

  it('does not mutate the input array', () => {
    const raw = Object.keys(CATEGORY_MAP)[0] as RawCategory;
    const products = [makeProduct(1, raw), makeProduct(2, raw)];
    const snapshot = [...products];

    mapProducts(products);

    expect(products).toEqual(snapshot);
  });

  it('handles a single product', () => {
    const raw = Object.keys(CATEGORY_MAP)[0] as RawCategory;
    const p = makeProduct(1, raw);

    const result = mapProducts([p]);

    expect(result.size).toBe(1);
    expect(result.get(CATEGORY_MAP[raw])).toEqual([p]);
  });
});
