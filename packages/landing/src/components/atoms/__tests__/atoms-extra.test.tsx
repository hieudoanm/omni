import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Dropzone } from '../Dropzone';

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
    render(<Dropzone accept='.csv' onFile={onFile} />);
    const zone = screen.getByRole('button', { name: /drop a file/i });
    fireEvent.drop(zone, { dataTransfer: { files: [] } });
    expect(onFile).not.toHaveBeenCalled();
  });

  it('handles multiple files in one drop', () => {
    const onFile = vi.fn();
    render(<Dropzone multiple onFile={onFile} />);
    const zone = screen.getByRole('button', { name: /drop a file/i });
    const first = new File(['a'], 'a.txt');
    const second = new File(['b'], 'b.txt');

    fireEvent.drop(zone, { dataTransfer: { files: [first, second] } });

    expect(onFile).toHaveBeenCalledTimes(2);
    expect(onFile).toHaveBeenNthCalledWith(1, first);
    expect(onFile).toHaveBeenNthCalledWith(2, second);
    expect(zone.textContent).toContain('2 file(s)');
  });

  it('opens the file picker by click or keyboard and respects disabled state', () => {
    const onFile = vi.fn();
    const { container, rerender } = render(<Dropzone onFile={onFile} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const clickSpy = vi.spyOn(input, 'click').mockImplementation(() => {});
    const zone = screen.getByRole('button', { name: /drop a file/i });

    fireEvent.click(zone);
    fireEvent.keyDown(zone, { key: 'Enter' });
    fireEvent.keyDown(zone, { key: ' ' });
    fireEvent.keyDown(zone, { key: 'x' });
    expect(clickSpy).toHaveBeenCalledTimes(3);

    rerender(<Dropzone disabled onFile={onFile} />);
    fireEvent.click(zone);
    fireEvent.keyDown(zone, { key: 'Enter' });
    expect(clickSpy).toHaveBeenCalledTimes(3);
    clickSpy.mockRestore();
  });
});
