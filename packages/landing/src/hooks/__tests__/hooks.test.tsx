import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useKeyboard } from '../use-keyboard';
import { useSWRegister } from '../useSWRegister';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  delete (navigator as never as Record<string, unknown>).serviceWorker;
  delete (globalThis as never as Record<string, unknown>).caches;
});

describe('useKeyboard', () => {
  it('handles registered keys and ignores unregistered keys', () => {
    const handler = vi.fn();
    renderHook(() => useKeyboard({ x: handler }));

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'y' }));

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0][0].key).toBe('x');
  });

  it('uses the latest key map and removes the listener on unmount', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender, unmount } = renderHook(({ map }) => useKeyboard(map), {
      initialProps: { map: { x: first } },
    });

    rerender({ map: { x: second } });
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);

    unmount();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    expect(second).toHaveBeenCalledTimes(1);
  });
});

describe('useSWRegister', () => {
  it('does nothing when service workers are unavailable', () => {
    expect(() => renderHook(() => useSWRegister())).not.toThrow();
  });

  it('registers the service worker outside development', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const register = vi.fn().mockResolvedValue({ scope: '/apps/' });
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { register },
    });

    renderHook(() => useSWRegister());

    await waitFor(() => expect(register).toHaveBeenCalledWith('/open.harness/sw.js'));
    await waitFor(() => expect(logSpy).toHaveBeenCalledWith('[SW] registered', '/apps/'));
  });

  it('logs registration failures', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const failure = new Error('failed');
    const register = vi.fn().mockRejectedValue(failure);
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: { register },
    });

    renderHook(() => useSWRegister());

    await waitFor(() => expect(warnSpy).toHaveBeenCalledWith('[SW] registration failed', failure));
  });

  it('unregisters workers and clears caches in development', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    const unregister = vi.fn();
    const cacheDelete = vi.fn();
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        getRegistrations: vi.fn().mockResolvedValue([{ unregister, scope: '/old/' }]),
      },
    });
    Object.defineProperty(globalThis, 'caches', {
      configurable: true,
      value: { keys: vi.fn().mockResolvedValue(['old-cache']), delete: cacheDelete },
    });

    renderHook(() => useSWRegister());

    await waitFor(() => expect(unregister).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(cacheDelete).toHaveBeenCalledWith('old-cache'));
    expect(logSpy).toHaveBeenCalledWith('[SW] unregistered', '/old/');
    expect(logSpy).toHaveBeenCalledWith('[SW] cleared cache', 'old-cache');
  });
});
