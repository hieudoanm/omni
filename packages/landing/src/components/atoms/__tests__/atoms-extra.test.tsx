import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BlogDate } from '../BlogDate';
import { Dropzone } from '../Dropzone';

describe('BlogDate', () => {
  it('formats short, long and relative dates', () => {
    const { container, rerender } = render(<BlogDate date='2024-03-15' />);
    expect(container.textContent).toContain('2024');
    rerender(<BlogDate date='2024-03-15' format='long' />);
    expect(container.textContent).toContain('March');
    const today = new Date().toISOString();
    rerender(<BlogDate date={today} format='relative' />);
    expect(container.textContent).toBe('Today');
  });

  it('covers every relative bucket', () => {
    const offsets: Array<[number, RegExp]> = [
      [1, /Yesterday/],
      [3, /days ago/],
      [10, /weeks? ago/],
      [60, /months? ago/],
      [500, /years? ago/],
    ];
    for (const [days, pattern] of offsets) {
      const date = new Date(Date.now() - days * 86400000).toISOString();
      const { container } = render(<BlogDate date={date} format='relative' />);
      expect(container.textContent).toMatch(pattern);
    }
  });
});

describe('Dropzone', () => {
  it('handles file selection and drops', () => {
    const onFile = vi.fn();
    const { container } = render(<Dropzone accept='.csv' onFile={onFile} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['x'], 'data.csv', { type: 'text/csv' });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFile).toHaveBeenCalledWith(file);

    // click opens file picker
    const clickSpy = vi.spyOn(input, 'click').mockImplementation(() => {});
    const zone = container.querySelector('[class*="border-dashed"], label, button, div')!;
    fireEvent.click(zone);

    // drag events
    fireEvent.dragOver(zone, { dataTransfer: { files: [] } });
    fireEvent.dragLeave(zone);
    fireEvent.drop(zone, { dataTransfer: { files: [file] } });
    expect(onFile).toHaveBeenCalledTimes(2);
    void clickSpy;
  });

  it('ignores drops with no files', () => {
    const onFile = vi.fn();
    const { container } = render(<Dropzone accept='.csv' onFile={onFile} />);
    const zone = container.firstElementChild!;
    fireEvent.drop(zone, { dataTransfer: { files: [] } });
    expect(onFile).not.toHaveBeenCalled();
  });
});
