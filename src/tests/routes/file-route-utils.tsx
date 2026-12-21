import { render, type RenderOptions } from '@testing-library/react';
import { createRouter, RouterProvider, createMemoryHistory } from '@tanstack/react-router';
import { routeTree } from '@/routeTree.gen';

export function createTestRouterFromFiles(initialLocation = '/') {
  return createRouter({
    routeTree,
    history: createMemoryHistory({
      initialEntries: [initialLocation],
    }),
  });
}

export function renderWithFileRoutes(initialLocation = '/', options: RenderOptions = {}) {
  const router = createTestRouterFromFiles(initialLocation);

  return {
    ...render(<RouterProvider router={router} />, options),
    router,
  };
}
