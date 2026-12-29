import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VibeSlotCode } from '../index';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const advance = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

describe('VibeSlotCode', () => {
  it('spins a single reel, switches categories, then spins all reels', () => {
    const { container } = render(<VibeSlotCode />);

    fireEvent.click(screen.getByRole('button', { name: /framework/i }));
    expect(screen.getByRole('button', { name: /spinning/i })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /mobile/i }));
    advance(1700);
    expect(screen.getByRole('button', { name: /spin again/i })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /mobile/i }));
    expect(screen.getByRole('button', { name: /framework/i })).toBeTruthy();

    fireEvent.keyDown(window, { key: 'x', code: 'KeyX' });
    fireEvent.click(screen.getByRole('button', { name: /^spin$/i }));
    expect(screen.getByRole('button', { name: /spinning/i })).toBeTruthy();

    fireEvent.keyDown(window, { key: ' ', code: 'Space' });
    fireEvent.click(screen.getByRole('button', { name: /cli/i }));
    advance(6200);

    expect(screen.getByRole('button', { name: /spin again/i })).toBeTruthy();
    expect(container.textContent).toContain('possible combinations');
  });

  it('starts spin-all from the spacebar and ignores unrelated keys', () => {
    render(<VibeSlotCode />);

    fireEvent.keyDown(window, { key: 'x', code: 'KeyX' });
    expect(screen.getByRole('button', { name: /^spin$/i })).toBeTruthy();

    fireEvent.keyDown(window, { key: ' ', code: 'Space' });
    expect(screen.getByRole('button', { name: /spinning/i })).toBeTruthy();
    advance(6200);
    expect(screen.getByRole('button', { name: /spin again/i })).toBeTruthy();
  });

  it('cleans timers up when unmounted mid-spin', () => {
    const { unmount } = render(<VibeSlotCode />);
    fireEvent.click(screen.getByRole('button', { name: /^spin$/i }));
    expect(screen.getByRole('button', { name: /spinning/i })).toBeTruthy();
    unmount();
    advance(6200);
  });
});
