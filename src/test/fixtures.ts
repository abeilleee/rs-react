import { Category, type Product } from '@/types';

export const product: Product = {
  id: 1,
  title: 'Test product',
  price: 10,
  description: 'desc',
  category: Category.Electronics,
  image: 'img.png',
};

export const product2: Product = {
  id: 2,
  title: 'Ring',
  price: 20,
  description: 'desc',
  category: Category.Jewelery,
  image: 'b.png',
};
