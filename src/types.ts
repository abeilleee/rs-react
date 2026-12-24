import type { CATEGORY_MAP } from './constants';

export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

export enum Category {
  All = 'All',
  Men = 'Men',
  Women = 'Women',
  Electronics = 'Electronics',
  Jewelery = 'Jewelery',
}

export type RawCategory = keyof typeof CATEGORY_MAP;
