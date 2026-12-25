import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MINUS, PLUS } from '@/components/InputNumber/InputNumber';
import { useCartStoreBase } from '@/store/cart.store';
import { product } from '@/test/fixtures';
import { Category } from '@/types';
import { Card } from './Card';

const renderCard = (quantity = 0) => {
  useCartStoreBase.setState({
    items: quantity > 0 ? new Map([[product.id, { product, quantity }]]) : new Map(),
  });
  render(<Card product={product} />);
};

describe('Card', () => {
  it('renders the product image with alt text', () => {
    renderCard();
    expect(screen.getByAltText('Test product')).toBeInTheDocument();
  });

  it('renders the product title', () => {
    renderCard();
    expect(screen.getByText('Test product')).toBeInTheDocument();
  });

  it('renders the product category', () => {
    renderCard();
    expect(screen.getByText(Category.Electronics)).toBeInTheDocument();
  });

  it('renders the product description', () => {
    renderCard();
    expect(screen.getByText('desc')).toBeInTheDocument();
  });

  it('renders the price', () => {
    renderCard();
    expect(screen.getByText('$10.00')).toBeInTheDocument();
  });

  it('shows Add to Cart when the product is not in the cart', () => {
    renderCard(0);
    expect(screen.getByRole('button', { name: /add to cart/iu })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /open cart/iu })).not.toBeInTheDocument();
  });

  it('calls addItem when Add to Cart is clicked', async () => {
    renderCard(0);

    await userEvent.click(screen.getByRole('button', { name: /add to cart/iu }));

    expect(useCartStoreBase.getState().items.get(product.id)?.quantity).toBe(1);
  });

  it('shows Open Cart and the quantity input when the product is in the cart', () => {
    renderCard(3);
    expect(screen.getByRole('button', { name: /open cart/iu })).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /add to cart/iu })).not.toBeInTheDocument();
  });

  it('opens the cart when Open Cart is clicked', async () => {
    renderCard(1);

    await userEvent.click(screen.getByRole('button', { name: /open cart/iu }));

    expect(useCartStoreBase.getState().isCartOpen).toBe(true);
  });

  it('increments the quantity when plus is clicked', async () => {
    renderCard(1);

    await userEvent.click(screen.getByRole('button', { name: PLUS }));

    expect(useCartStoreBase.getState().items.get(product.id)?.quantity).toBe(2);
  });

  it('decrements the quantity when minus is clicked', async () => {
    renderCard(2);

    await userEvent.click(screen.getByRole('button', { name: MINUS }));

    expect(useCartStoreBase.getState().items.get(product.id)?.quantity).toBe(1);
  });

  it('shows the image placeholder when the image fails to load', () => {
    renderCard();

    fireEvent.error(screen.getByAltText('Test product'));

    expect(screen.queryByAltText('Test product')).not.toBeInTheDocument();
  });
});
