import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CATEGORIES } from '@/constants';
import { useCatalogStore } from '@/store/catalog.store';
import { Tabs } from './Tabs';

const renderTabs = (activeTab = CATEGORIES[0]) => {
  useCatalogStore.setState({ activeTab });
  render(<Tabs />);
};

describe('Tabs', () => {
  it('renders a tablist with an accessible name', () => {
    renderTabs();
    expect(screen.getByRole('tablist', { name: 'Product categories' })).toBeInTheDocument();
  });

  it('renders a tab for each category', () => {
    renderTabs();
    expect(screen.getAllByRole('tab')).toHaveLength(CATEGORIES.length);
  });

  it('renders the category names as tab labels', () => {
    renderTabs();
    for (const category of CATEGORIES) {
      expect(screen.getByRole('tab', { name: category })).toBeInTheDocument();
    }
  });

  it('marks the active tab as selected', () => {
    const active = CATEGORIES[1];
    renderTabs(active);

    expect(screen.getByRole('tab', { name: active })).toHaveAttribute('aria-selected', 'true');
  });

  it('marks other tabs as not selected', () => {
    const active = CATEGORIES[0];
    renderTabs(active);

    const others = CATEGORIES.filter((c) => c !== active);
    for (const category of others) {
      expect(screen.getByRole('tab', { name: category })).toHaveAttribute('aria-selected', 'false');
    }
  });

  it('calls setActiveTab with the clicked category', async () => {
    const target = CATEGORIES[2];
    renderTabs(CATEGORIES[0]);

    await userEvent.click(screen.getByRole('tab', { name: target }));

    expect(useCatalogStore.getState().activeTab).toBe(target);
  });
});
