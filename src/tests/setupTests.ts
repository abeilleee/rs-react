import { server } from '@/mocks/server';
import '@testing-library/jest-dom';

export const navigateMock = vi.fn();

beforeAll(() => {
  server.listen();
});

afterEach(() => {
  server.resetHandlers();
  vi.clearAllMocks();
});

afterAll(() => {
  server.close();
});
