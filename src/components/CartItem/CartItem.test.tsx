import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MINUS, PLUS } from '@/components/InputNumber/InputNumber';
import { type CartItem as CartItemType, useCartStoreBase } from '@/store/cart.store';
import { product } from '@/test/fixtures';
import { Category } from '@/types';
import { CartItem } from './CartItem';

const item: CartItemType = { product, quantity: 3 };

const setup = (overrides: Partial<CartItemType> = {}) => {
  const nextItem = { ...item, ...overrides };

  useCartStoreBase.setState({
    items: new Map([[nextItem.product.id, nextItem]]),
  });

  render(<CartItem item={nextItem} />);

  return nextItem;
};

beforeEach(() => {
  useCartStoreBase.setState({ items: new Map(), isCartOpen: false });
});

describe('CartItem', () => {
  it('renders the product image with alt text', () => {
    setup();
    expect(screen.getByAltText('Test product')).toBeInTheDocument();
  });

  it('renders the product title', () => {
    setup();
    expect(screen.getByText('Test product')).toBeInTheDocument();
  });

  it('renders the product category', () => {
    setup();
    expect(screen.getByText(Category.Electronics)).toBeInTheDocument();
  });

  it('renders the subtotal as price times quantity', () => {
    setup({ quantity: 3 });
    expect(screen.getByText('$30.00')).toBeInTheDocument();
  });

  it('renders the quantity', () => {
    setup({ quantity: 3 });
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('removes the item when the remove button is clicked', async () => {
    setup();

    await userEvent.click(screen.getByRole('button', { name: /remove/iu }));

    expect(useCartStoreBase.getState().items.has(product.id)).toBe(false);
  });

  it('increments the quantity when the plus button is clicked', async () => {
    setup({ quantity: 1 });

    await userEvent.click(screen.getByRole('button', { name: PLUS }));

    expect(useCartStoreBase.getState().items.get(product.id)?.quantity).toBe(2);
  });

  it('decrements the quantity when the minus button is clicked', async () => {
    setup({ quantity: 2 });

    await userEvent.click(screen.getByRole('button', { name: MINUS }));

    expect(useCartStoreBase.getState().items.get(product.id)?.quantity).toBe(1);
  });
});
