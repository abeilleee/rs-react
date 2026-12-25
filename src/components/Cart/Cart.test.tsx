import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MINUS, PLUS } from '@/components/InputNumber/InputNumber';
import { useCartStoreBase } from '@/store/cart.store';
import { product, product2 } from '@/test/fixtures';
import { Cart } from './Cart';

const renderCart = (items = new Map(), isOpen = true) => {
  useCartStoreBase.setState({ items, isCartOpen: isOpen });
  render(<Cart />);
};

beforeEach(() => {
  useCartStoreBase.setState({ items: new Map(), isCartOpen: false });
});

describe('Cart', () => {
  it('renders nothing when the cart is closed', () => {
    renderCart(new Map(), false);
    expect(screen.queryByRole('heading', { name: 'Cart' })).not.toBeInTheDocument();
  });

  it('renders the cart heading when open', () => {
    renderCart();
    expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
  });

  it('shows the empty state when there are no items', () => {
    renderCart();
    expect(screen.getByText('Your Cart is empty')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /continue shopping/iu })).toBeInTheDocument();
  });

  it('does not show Clear all when the cart is empty', () => {
    renderCart();
    expect(screen.queryByRole('button', { name: /clear all/iu })).not.toBeInTheDocument();
  });

  it('renders a cart item for each entry', () => {
    renderCart(
      new Map([
        [product.id, { product: product, quantity: 1 }],
        [product2.id, { product: product2, quantity: 2 }],
      ]),
    );

    expect(screen.getByText('Test product')).toBeInTheDocument();
    expect(screen.getByText('Ring')).toBeInTheDocument();
  });

  it('shows Clear all when there are items', () => {
    renderCart(new Map([[product.id, { product: product, quantity: 1 }]]));
    expect(screen.getByRole('button', { name: /clear all/iu })).toBeInTheDocument();
  });

  it('clears the cart when Clear all is clicked', async () => {
    renderCart(new Map([[product.id, { product: product, quantity: 1 }]]));

    await userEvent.click(screen.getByRole('button', { name: /clear all/iu }));

    expect(useCartStoreBase.getState().items.size).toBe(0);
  });

  it('shows the total quantity and subtotal', () => {
    renderCart(
      new Map([
        [product.id, { product: product, quantity: 2 }],
        [product2.id, { product: product2, quantity: 1 }],
      ]),
    );

    expect(screen.getByText('3 pcs')).toBeInTheDocument();
    expect(screen.getByText('$40.00')).toBeInTheDocument();
  });

  it('closes the cart when the overlay is clicked', async () => {
    renderCart();
    await userEvent.click(screen.getByRole('presentation'));
    expect(useCartStoreBase.getState().isCartOpen).toBe(false);
  });

  it('does not close the cart when the container is clicked', async () => {
    renderCart(new Map([[product.id, { product: product, quantity: 1 }]]));

    await userEvent.click(screen.getByText('Cart'));

    expect(useCartStoreBase.getState().isCartOpen).toBe(true);
  });

  it('closes the cart on Escape', async () => {
    renderCart();
    await userEvent.keyboard('{Escape}');
    expect(useCartStoreBase.getState().isCartOpen).toBe(false);
  });

  it('closes the cart when Continue shopping is clicked', async () => {
    renderCart();

    await userEvent.click(screen.getByRole('button', { name: /continue shopping/iu }));

    expect(useCartStoreBase.getState().isCartOpen).toBe(false);
  });

  it('increments an item when plus is clicked', async () => {
    renderCart(new Map([[product.id, { product: product, quantity: 1 }]]));

    await userEvent.click(screen.getByRole('button', { name: PLUS }));

    expect(useCartStoreBase.getState().items.get(product.id)?.quantity).toBe(2);
  });

  it('decrements an item when minus is clicked', async () => {
    renderCart(new Map([[product.id, { product: product, quantity: 2 }]]));

    await userEvent.click(screen.getByRole('button', { name: MINUS }));

    expect(useCartStoreBase.getState().items.get(product.id)?.quantity).toBe(1);
  });
});
