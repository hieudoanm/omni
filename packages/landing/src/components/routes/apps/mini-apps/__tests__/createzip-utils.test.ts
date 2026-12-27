import { describe, expect, it, vi } from 'vitest';
import { crc32, createZipBlob, downloadBlob } from '../CreateZip/utils';

describe('crc32', () => {
  it('computes known checksums', () => {
    expect(crc32(new Uint8Array([]))).toBe(0);
    // crc32 of "123456789" is the well-known check value 0xCBF43926
    const data = new TextEncoder().encode('123456789');
    expect(crc32(data)).toBe(0xcbf43926);
  });
});

describe('createZipBlob', () => {
  it('builds a parseable zip archive', async () => {
    const file = new File(['hello world'], 'hello.txt', { type: 'text/plain' });
    const blob = await createZipBlob([{ file, name: 'hello.txt' }]);
    expect(blob.type).toBe('application/zip');
    const bytes = new Uint8Array(await blob.arrayBuffer());
    // local file header magic
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    // file contents appear verbatim (stored, not compressed)
    const text = new TextDecoder().decode(bytes);
    expect(text).toContain('hello world');
    expect(text).toContain('hello.txt');
  });

  it('handles multiple entries and empty archives', async () => {
    const a = new File(['aaa'], 'a.txt');
    const b = new File(['bbb'], 'b.txt');
    const blob = await createZipBlob([
      { file: a, name: 'dir/a.txt' },
      { file: b, name: 'b.txt' },
    ]);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const text = new TextDecoder().decode(bytes);
    expect(text).toContain('dir/a.txt');
    expect(text).toContain('b.txt');
    expect(bytes.length).toBeGreaterThan(100);
    const empty = await createZipBlob([]);
    expect(empty.size).toBe(22);
  });
});

describe('downloadBlob', () => {
  it('creates and revokes object urls', () => {
    const create = vi.fn(() => 'blob:mock');
    const revoke = vi.fn();
    URL.createObjectURL = create;
    URL.revokeObjectURL = revoke;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    downloadBlob(new Blob(['x']), 'file.zip');
    expect(create).toHaveBeenCalled();
    expect(revoke).toHaveBeenCalledWith('blob:mock');
    clickSpy.mockRestore();
  });
});
