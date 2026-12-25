import { render, screen } from '@testing-library/react';
import { useCatalogStore } from '@/store/catalog.store';
import { Category } from '@/types';
import type { Product } from '@/types';
import { Grid } from './Grid';

vi.mock('@/components/Card', () => ({
  Card: ({ product }: { product: Product }) => <div data-testid="card">{product.title}</div>,
}));

const makeProduct = (id: number, title: string, category: Category): Product => ({
  id,
  title,
  price: 10,
  description: 'desc',
  category,
  image: 'img.png',
});

const products = new Map<Category, Product[]>([
  [Category.Electronics, [makeProduct(1, 'Phone', Category.Electronics)]],
  [Category.Men, [makeProduct(2, 'Shirt', Category.Men)]],
]);

const renderGrid = (activeTab: Category) => {
  useCatalogStore.setState({ products, activeTab });
  render(<Grid />);
};

describe('Grid', () => {
  it('renders all products when the active tab is All', () => {
    renderGrid(Category.All);
    expect(screen.getAllByTestId('card')).toHaveLength(2);
    expect(screen.getByText('Phone')).toBeInTheDocument();
    expect(screen.getByText('Shirt')).toBeInTheDocument();
  });

  it('renders only products of the active category', () => {
    renderGrid(Category.Electronics);
    expect(screen.getAllByTestId('card')).toHaveLength(1);
    expect(screen.getByText('Phone')).toBeInTheDocument();
    expect(screen.queryByText('Shirt')).not.toBeInTheDocument();
  });

  it('renders an empty grid when the category has no products', () => {
    useCatalogStore.setState({
      products: new Map([[Category.Electronics, []]]),
      activeTab: Category.Electronics,
    });
    render(<Grid />);

    expect(screen.queryAllByTestId('card')).toHaveLength(0);
  });

  it('renders an empty grid when products are empty', () => {
    useCatalogStore.setState({
      products: new Map(),
      activeTab: Category.All,
    });
    render(<Grid />);

    expect(screen.queryAllByTestId('card')).toHaveLength(0);
  });
});
