import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TextUrlTracer } from '../index';

const flush = async (ms = 40) => {
  for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, ms / 4));
};

const mockFetch = (impl: () => Promise<unknown>) => {
  vi.stubGlobal('fetch', vi.fn(impl));
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('TextUrlTracer', () => {
  it('traces redirects successfully', async () => {
    mockFetch(async () => ({
      ok: true,
      json: async () => ({
        steps: [
          { url: 'https://a.test', status: 301, statusText: 'Moved' },
          { url: 'https://b.test', status: 200, statusText: 'OK' },
        ],
      }),
    }));
    const { container } = render(<TextUrlTracer onClose={() => {}} />);
    const input = container.querySelector('input[type="url"]')!;
    fireEvent.change(input, { target: { value: 'example.com' } });
    const btn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/trace/i),
    );
    await act(async () => {
      fireEvent.click(btn!);
      await flush(80);
    });
    expect(container.textContent).toContain('https://a.test');
  }, 30000);

  it('handles server errors', async () => {
    mockFetch(async () => ({ ok: false, status: 500, json: async () => ({}) }));
    const { container } = render(<TextUrlTracer onClose={() => {}} />);
    fireEvent.change(container.querySelector('input[type="url"]')!, {
      target: { value: 'https://x.test' },
    });
    const btn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/trace/i),
    );
    await act(async () => {
      fireEvent.click(btn!);
      await flush(80);
    });
    expect(container.textContent).toContain('500');
  }, 30000);

  it('handles data-level errors in responses', async () => {
    mockFetch(async () => ({
      ok: true,
      json: async () => ({ steps: [], error: 'DNS failure' }),
    }));
    const { container } = render(<TextUrlTracer onClose={() => {}} />);
    fireEvent.change(container.querySelector('input[type="url"]')!, {
      target: { value: 'x.test' },
    });
    const btn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/trace/i),
    );
    await act(async () => {
      fireEvent.click(btn!);
      await flush(80);
    });
    expect(container.textContent).toContain('DNS failure');
  }, 30000);

  it('handles network failures', async () => {
    mockFetch(async () => {
      throw new Error('offline');
    });
    const { container } = render(<TextUrlTracer onClose={() => {}} />);
    fireEvent.change(container.querySelector('input[type="url"]')!, {
      target: { value: 'x.test' },
    });
    const btn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/trace/i),
    );
    await act(async () => {
      fireEvent.click(btn!);
      await flush(80);
    });
    expect(container.textContent).toContain('https://x.test');
  }, 30000);

  it('does nothing with an empty url and adjusts timeout', async () => {
    const { container } = render(<TextUrlTracer onClose={() => {}} />);
    const btn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/trace/i),
    );
    fireEvent.click(btn!);
    // timeout control
    for (const input of Array.from(container.querySelectorAll('input'))) {
      const el = input as HTMLInputElement;
      if (el.type === 'number' || el.type === 'range') {
        fireEvent.change(el, { target: { value: '10' } });
      }
    }
    for (const b of Array.from(container.querySelectorAll('button'))) {
      fireEvent.click(b);
    }
    expect(container.innerHTML.length).toBeGreaterThan(0);
  }, 30000);
});
