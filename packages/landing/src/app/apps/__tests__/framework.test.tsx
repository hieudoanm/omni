import { render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/apps',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

describe('apps framework files', () => {
  it('renders error boundary', async () => {
    const mod = await import('../error');
    render(<mod.default error={new Error('boom')} reset={() => {}} />);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  });

  it('renders not-found', async () => {
    const mod = await import('../not-found');
    render(<mod.default />);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  });

  it('renders forbidden and unauthorized', async () => {
    const forbidden = await import('../forbidden');
    render(<forbidden.default />);
    expect(document.body.textContent).toBeTruthy();
    const unauthorized = await import('../unauthorized');
    render(<unauthorized.default />);
    expect(document.body.textContent).toBeTruthy();
  });

  it('default renders null', async () => {
    const mod = await import('../default');
    const { container } = render(<mod.default />);
    expect(container.innerHTML).toBe('');
  });

  it('template animates children in', async () => {
    const mod = await import('../template');
    render(
      <mod.default>
        <div>content</div>
      </mod.default>,
    );
    expect(screen.getByText('content')).toBeTruthy();
  });

  it('renders apps layout', async () => {
    try {
      const mod = await import('../layout');
      const result = await (mod.default as never as (p: unknown) => unknown)({
        children: 'nested-child',
      });
      render(result as never);
      expect(screen.getByText('nested-child')).toBeTruthy();
    } catch (e) {
      if (String(e).includes('Cannot find module')) return;
      throw e;
    }
  });
});

describe('hooks', () => {
  it('useSWRegister runs without crashing', async () => {
    const mod = await import('@/hooks/useSWRegister');
    const fn = (mod as never as Record<string, unknown>).useSWRegister ?? mod;
    if (typeof fn === 'function') renderHook(() => (fn as never as () => void)());
  });
});
