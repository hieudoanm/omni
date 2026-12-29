import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppsStoreTemplate } from '../app/AppsStoreTemplate/AppsStoreTemplate';
import type { StoreSection } from '../app/AppsStoreTemplate/AppsStoreTemplate';

const Icon = () => null;

const sections: StoreSection[] = [
  {
    id: 'games',
    label: 'Games',
    items: [
      {
        label: 'Chess',
        description: 'play chess online',
        href: '/chess',
        icon: Icon,
      },
      {
        label: 'Slots',
        description: 'spin the reels',
        href: '/slots',
        icon: Icon,
      },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: [
      {
        label: 'Regex',
        description: 'build regex',
        href: '/regex',
        icon: Icon,
      },
    ],
  },
] as never as StoreSection[];

describe('AppsStoreTemplate', () => {
  it('renders every section and item without search or filters', () => {
    const { container } = render(<AppsStoreTemplate title='Apps' sections={sections} />);
    expect(container.textContent).toContain('Chess');
    expect(container.textContent).toContain('Slots');
    expect(container.textContent).toContain('Regex');
    expect(container.querySelector('input[type="text"]')).toBeNull();
    expect(container.textContent).not.toContain('All');
  });

  it('toggles sections open and closed', () => {
    const { container } = render(<AppsStoreTemplate title='Apps' sections={sections} />);
    const gamesToggle = container.querySelector('section[aria-label="Games"] input');
    expect(gamesToggle).toBeTruthy();
    expect((gamesToggle as HTMLInputElement).checked).toBe(true);
    fireEvent.click(gamesToggle!);
    expect((gamesToggle as HTMLInputElement).checked).toBe(false);
  });

  it('restricts to a single section when section prop is set', () => {
    const { container } = render(
      <AppsStoreTemplate title='Apps' sections={sections} section='games' />,
    );
    expect(container.textContent).toContain('Chess');
    expect(container.textContent).not.toContain('Regex');
  });
});
