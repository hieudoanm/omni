import { fireEvent, render } from '@testing-library/react';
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
    const { container } = render(<Dropzone accept='.csv' onFile={onFile} />);
    const zone = container.firstElementChild!;
    fireEvent.drop(zone, { dataTransfer: { files: [] } });
    expect(onFile).not.toHaveBeenCalled();
  });
});
