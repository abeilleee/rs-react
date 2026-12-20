import { screen } from '@testing-library/react';
import { renderWithFileRoutes } from './file-route-utils';

describe('Individual Route Components', () => {
  it('renders the about route component', async () => {
    renderWithFileRoutes('/about');
    expect(await screen.findByText(/abeilleee/iu)).toBeInTheDocument();
  });

  it('renders the main route with characters', async () => {
    renderWithFileRoutes('/characters?page=1');
    expect(await screen.findByTestId('catalog')).toBeInTheDocument();
  });

  it('renders the detail route', async () => {
    renderWithFileRoutes('/characters/1');
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });

  it('renders the 404 page on an unknown route', async () => {
    renderWithFileRoutes('/this-route-does-not-exist');
    expect(await screen.findByText('404')).toBeInTheDocument();
  });

  it('renders the 404 page for a non-numeric character id', async () => {
    renderWithFileRoutes('/characters/abc');

    expect(await screen.findByText('404')).toBeInTheDocument();
  });

  it('renders the 404 page for a negative character id', async () => {
    renderWithFileRoutes('/characters/-1');

    expect(await screen.findByText('404')).toBeInTheDocument();
  });

  it('renders the 404 page for character id 0', async () => {
    renderWithFileRoutes('/characters/0');

    expect(await screen.findByText('404')).toBeInTheDocument();
  });
});
