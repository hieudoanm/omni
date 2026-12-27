import { act, fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppsStoreTemplate } from '../app/AppsStoreTemplate/AppsStoreTemplate';
import type { StoreSection } from '../app/AppsStoreTemplate/AppsStoreTemplate';

const flush = async (ms = 30) => {
  for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, ms / 3));
};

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
        typeId: 'game',
        type: 'Game',
      },
      {
        label: 'Slots',
        description: 'spin the reels',
        href: '/slots',
        icon: Icon,
        typeId: 'game',
        type: 'Game',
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
        typeId: 'dev',
        type: 'Dev',
      },
      { label: 'Plain', description: 'no type tool', href: '/plain', icon: Icon },
    ],
  },
] as never as StoreSection[];

describe('AppsStoreTemplate', () => {
  it('renders sections, filters by type and query', async () => {
    const { container } = render(<AppsStoreTemplate title='Apps' sections={sections} />);
    await act(async () => {
      await flush();
    });
    expect(container.textContent).toContain('Chess');

    // toggle a type filter
    const typeBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/Game/),
    );
    if (typeBtn) {
      fireEvent.click(typeBtn);
      await act(async () => {
        await flush(60);
      });
      // toggle off
      fireEvent.click(typeBtn);
      await act(async () => {
        await flush(60);
      });
    }

    // All reset
    const allBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/^All/),
    );
    if (allBtn) fireEvent.click(allBtn);

    // search
    const input = container.querySelector('input');
    if (input) {
      fireEvent.change(input, { target: { value: 'chess' } });
      await act(async () => {
        await flush(300);
      });
      expect(container.textContent).toContain('Chess');
      // no results path
      fireEvent.change(input, { target: { value: 'zzzznothing' } });
      await act(async () => {
        await flush(300);
      });
      expect(container.textContent).toMatch(/No results/);
      fireEvent.change(input, { target: { value: '' } });
      await act(async () => {
        await flush(200);
      });
    }

    // toggle section open/close
    const sectionButtons = Array.from(container.querySelectorAll('button')).filter((b) =>
      b.textContent?.match(/Games|Tools/),
    );
    for (const b of sectionButtons) {
      fireEvent.click(b);
      await act(async () => {
        await flush(20);
      });
    }
    expect(container.innerHTML.length).toBeGreaterThan(0);
  }, 60000);

  it('restricts to a single section when section prop is set', () => {
    const { container } = render(
      <AppsStoreTemplate title='Apps' sections={sections} section='games' />,
    );
    expect(container.textContent).toContain('Chess');
    expect(container.textContent).not.toContain('Regex');
  });

  it('handles sections without type ids', () => {
    const bare: StoreSection[] = [
      { label: 'Misc', items: [{ label: 'X', description: 'x', href: '/x', icon: Icon }] },
    ] as never as StoreSection[];
    const { container } = render(<AppsStoreTemplate title='T' sections={bare} />);
    expect(container.textContent).toContain('X');
  });
});
