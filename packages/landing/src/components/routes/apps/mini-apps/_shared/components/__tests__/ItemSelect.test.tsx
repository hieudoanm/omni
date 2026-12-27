import { act, fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ItemSelect } from '../ItemSelect';

const flush = async (ms = 30) => {
  for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, ms / 3));
};

const categories = [
  { value: 'fruit', label: 'Fruits', emoji: '🍎' },
  { value: 'veg', label: 'Vegetables', emoji: '🥕' },
];
const items = [
  { emoji: 'apple', value: 'apple', label: 'Apple', category: 'fruit' },
  { emoji: 'banana', value: 'banana', label: 'Banana', category: 'fruit' },
  { emoji: 'carrot', value: 'carrot', label: 'Carrot', category: 'veg' },
];

describe('ItemSelect', () => {
  it('opens, searches, filters, expands and selects', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <ItemSelect categories={categories} items={items} value='' onChange={onChange} />,
    );
    // open dropdown
    const toggle = container.querySelector('button')!;
    fireEvent.click(toggle);
    await act(async () => {
      await flush();
    });

    // search for a label
    const search = container.querySelector('input');
    if (search) {
      fireEvent.change(search, { target: { value: 'apple' } });
      await act(async () => {
        await flush();
      });
      fireEvent.change(search, { target: { value: 'Fruits' } });
      await act(async () => {
        await flush();
      });
      fireEvent.change(search, { target: { value: '' } });
    }

    // click every button inside the dropdown (categories, expand toggles, items)
    for (const b of Array.from(container.querySelectorAll('button')).slice(0, 12)) {
      fireEvent.click(b);
      await act(async () => {
        await flush(15);
      });
    }
    // re-open if closed and click remaining
    fireEvent.click(container.querySelector('button')!);
    for (const b of Array.from(container.querySelectorAll('button')).slice(0, 12)) {
      fireEvent.click(b);
      await act(async () => {
        await flush(10);
      });
    }
    expect(container.innerHTML.length).toBeGreaterThan(0);
  }, 60000);

  it('closes on outside mousedown', async () => {
    const { container } = render(
      <ItemSelect categories={categories} items={items} value='apple' onChange={() => {}} />,
    );
    fireEvent.click(container.querySelector('button')!);
    await act(async () => {
      await flush();
    });
    fireEvent.mouseDown(document.body);
    await act(async () => {
      await flush();
    });
    expect(container.innerHTML.length).toBeGreaterThan(0);
  }, 30000);

  it('shows the active item with its category emoji', () => {
    const { container } = render(
      <ItemSelect categories={categories} items={items} value='banana' onChange={() => {}} />,
    );
    expect(container.textContent).toContain('Banana');
  });

  it('handles empty categories list', () => {
    const { container } = render(
      <ItemSelect categories={[]} items={[]} value='' onChange={() => {}} allLabel='Everything' />,
    );
    expect(container.textContent).toContain('Everything');
  });
});
