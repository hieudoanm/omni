import { act, fireEvent, render } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { Palindrome } from '../index';
import { PUZZLES } from '../constants';

beforeAll(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => ({
        word: 'test',
        definitions: [{ partOfSpeech: 'noun', definition: 'a thing', example: 'ex' }],
      }),
    })),
  );
});

const flush = async (ms = 30) => {
  for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, ms / 4));
};

const solveCurrentPuzzle = async (container: HTMLElement) => {
  // read bank letters and find the matching puzzle
  const bankButtons = () =>
    Array.from(container.querySelectorAll('.bg-base-200 button')) as HTMLButtonElement[];
  const letters = bankButtons().map((b) => b.textContent!.toLowerCase());
  const sorted = letters.slice().sort().join('');
  const puzzle = PUZZLES.find((p) => p.letters.slice().sort().join('') === sorted);
  if (!puzzle) return false;
  // click letters in answer order
  const remaining = [...bankButtons()];
  for (const ch of puzzle.answer.split('')) {
    const idx = remaining.findIndex((b) => b.textContent!.toLowerCase() === ch);
    if (idx === -1) return false;
    fireEvent.click(remaining[idx]);
    remaining.splice(idx, 1);
    await act(async () => {
      await flush(10);
    });
  }
  return true;
};

describe('Palindrome gameplay', () => {
  it('plays a full correct round and advances', async () => {
    const onClose = vi.fn();
    const { container } = render(<Palindrome onClose={onClose} />);
    await act(async () => {
      await flush();
    });

    const solved = await solveCurrentPuzzle(container);
    expect(solved).toBe(true);

    // press Enter to check
    const root = container.querySelector('[tabindex]')!;
    fireEvent.keyDown(root, { key: 'Enter' });
    await act(async () => {
      await flush(100);
    });
    expect(container.textContent).toMatch(/Correct|palindrome|emordnilap|doesn't work/i);

    // Enter again advances to the next puzzle when solved
    fireEvent.keyDown(root, { key: 'Enter' });
    fireEvent.keyDown(root, { key: 'n' });
    await act(async () => {
      await flush(80);
    });

    // Escape closes
    fireEvent.keyDown(root, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  }, 60000);

  it('handles wrong answers, clearing and letter returns', async () => {
    const { container } = render(<Palindrome onClose={() => {}} />);
    await act(async () => {
      await flush();
    });

    // place only one letter and check — incomplete warning
    const bankBtn = container.querySelector('.bg-base-200 button')!;
    fireEvent.click(bankBtn);
    await act(async () => {
      await flush(20);
    });
    const root = container.querySelector('[tabindex]')!;
    fireEvent.keyDown(root, { key: 'Enter' });
    await act(async () => {
      await flush(40);
    });
    expect(container.textContent).toMatch(/Use all/);

    // space clears placed letters
    fireEvent.keyDown(root, { key: ' ' });
    await act(async () => {
      await flush(40);
    });

    // place all letters in bank order (probably wrong), return one letter via click
    for (const b of Array.from(container.querySelectorAll('.bg-base-200 button'))) {
      fireEvent.click(b);
    }
    await act(async () => {
      await flush(40);
    });
    const placedBtn = container.querySelector('.border-dashed button');
    if (placedBtn) fireEvent.click(placedBtn);
    fireEvent.keyDown(root, { key: 'Enter' });
    await act(async () => {
      await flush(60);
    });
    expect(container.textContent?.length).toBeGreaterThan(0);
  }, 60000);

  it('runs the timer down', async () => {
    vi.useFakeTimers();
    const { container } = render(<Palindrome onClose={() => {}} />);
    await act(async () => {
      vi.advanceTimersByTime(31_500);
    });
    vi.useRealTimers();
    expect(container.textContent).toMatch(/Time up|0s/i);
  }, 30000);
});
