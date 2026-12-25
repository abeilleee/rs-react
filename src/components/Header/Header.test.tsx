import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@/context/ThemeProvider';
import { useCartStoreBase } from '@/store/cart.store';
import { product } from '@/test/fixtures';
import { Header } from './Header';

const renderHeader = () =>
  render(
    <ThemeProvider>
      <Header />
    </ThemeProvider>,
  );

beforeEach(() => {
  useCartStoreBase.setState({ items: new Map(), isCartOpen: false });
});

describe('Header', () => {
  it('renders the shop title', () => {
    renderHeader();
    expect(screen.getByRole('heading', { name: 'MINI shop' })).toBeInTheDocument();
  });

  it('renders the Cart button', () => {
    renderHeader();
    expect(screen.getByRole('button', { name: /cart/iu })).toBeInTheDocument();
  });

  it('does not show the badge when the cart is empty', () => {
    renderHeader();
    expect(screen.queryByText(/\(\d+\)/u)).not.toBeInTheDocument();
  });

  it('shows the badge with the total quantity when the cart has items', () => {
    useCartStoreBase.setState({
      items: new Map([[product.id, { product, quantity: 3 }]]),
    });

    renderHeader();

    expect(screen.getByText('(3)')).toBeInTheDocument();
  });

  it('opens the cart when the Cart button is clicked', async () => {
    renderHeader();

    await userEvent.click(screen.getByRole('button', { name: /cart/iu }));

    expect(useCartStoreBase.getState().isCartOpen).toBe(true);
  });

  it('renders the Cart component when the cart is open', () => {
    useCartStoreBase.setState({ isCartOpen: true });

    renderHeader();

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
  });

  it('does not render the Cart component when the cart is closed', () => {
    renderHeader();
    expect(screen.queryByRole('heading', { name: 'Cart' })).not.toBeInTheDocument();
  });
});
