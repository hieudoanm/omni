import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CreateZip } from '../CreateZip';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const addFile = (container: HTMLElement, file: File) => {
  const input = container.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, { target: { files: [file] } });
};

describe('CreateZip component', () => {
  it('adds files, renames the archive, creates it, and removes entries', async () => {
    const createObjectUrl = vi.fn(() => 'blob:zip');
    const revokeObjectUrl = vi.fn();
    vi.stubGlobal('URL', {
      ...URL,
      createObjectURL: createObjectUrl,
      revokeObjectURL: revokeObjectUrl,
    });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const { container } = render(<CreateZip onClose={() => {}} />);
    expect(screen.getByRole('button', { name: /create zip \(0 files\)/i })).toBeTruthy();

    addFile(container, new File(['hello'], 'hello.txt', { type: 'text/plain' }));
    expect(container.textContent).toContain('hello.txt');
    expect(screen.getByRole('button', { name: /create zip \(1 files\)/i })).toBeTruthy();

    fireEvent.change(screen.getByDisplayValue('archive.zip'), {
      target: { value: 'files.zip' },
    });
    fireEvent.click(screen.getByRole('button', { name: /create zip/i }));

    await waitFor(() => expect(createObjectUrl).toHaveBeenCalledTimes(1));
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:zip');

    fireEvent.click(screen.getByRole('button', { name: '✕' }));
    expect(container.textContent).not.toContain('hello.txt');
    expect(screen.getByRole('button', { name: /create zip \(0 files\)/i })).toBeTruthy();
  });

  it('alerts when archive creation fails', async () => {
    const alertSpy = vi.fn();
    vi.stubGlobal('alert', alertSpy);
    vi.spyOn(File.prototype, 'arrayBuffer').mockRejectedValue(new Error('read failed'));

    const { container } = render(<CreateZip onClose={() => {}} />);
    addFile(container, new File(['broken'], 'broken.txt'));
    fireEvent.click(screen.getByRole('button', { name: /create zip/i }));

    await waitFor(() => expect(alertSpy).toHaveBeenCalledWith('Failed to create ZIP: read failed'));
    expect(screen.getByRole('button', { name: /create zip \(1 files\)/i })).toBeTruthy();
  });
});
