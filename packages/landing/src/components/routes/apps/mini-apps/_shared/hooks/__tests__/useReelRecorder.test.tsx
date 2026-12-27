import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { useReelRecorder } from '../useReelRecorder';
import { createRef } from 'react';

vi.mock('html2canvas-pro', () => ({
  default: vi.fn(async () => {
    const c = document.createElement('canvas');
    return c;
  }),
}));

let mediaRecorderInstances: FakeRecorder[];

class FakeRecorder {
  static isTypeSupported = (mime: string) => mime !== 'video/mp4';
  state: 'inactive' | 'recording' = 'inactive';
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  mimeType: string;
  constructor(_stream: unknown, opts: { mimeType: string }) {
    this.mimeType = opts.mimeType;
    mediaRecorderInstances.push(this);
  }
  start() {
    this.state = 'recording';
    queueMicrotask(() => {
      this.ondataavailable?.({ data: new Blob(['frame'], { type: this.mimeType }) });
    });
  }
  stop() {
    if (this.state === 'inactive') return;
    this.state = 'inactive';
    queueMicrotask(() => this.onstop?.());
  }
}

const flush = async (ms = 60) => {
  for (let i = 0; i < 10; i++) {
    await new Promise((r) => setTimeout(r, ms / 5));
  }
};

beforeAll(() => {
  mediaRecorderInstances = [];
  vi.stubGlobal('MediaRecorder', FakeRecorder);
  HTMLCanvasElement.prototype.captureStream = vi.fn(() => ({
    getTracks: () => [{ stop: vi.fn() }],
  })) as never;
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
    clearRect: vi.fn(),
    drawImage: vi.fn(),
  })) as never;
});

afterEach(() => {
  mediaRecorderInstances = [];
});

const setup = (spinning = false) => {
  const node = document.createElement('div');
  document.body.appendChild(node);
  const captureRef = createRef<HTMLDivElement>() as never as { current: HTMLDivElement };
  captureRef.current = node;
  const spin = vi.fn();
  return { captureRef, spin, spinning };
};

describe('useReelRecorder', () => {
  it('records, stops and produces a blob', async () => {
    const { captureRef, spin } = setup();
    const { result } = renderHook(() => useReelRecorder({ captureRef, spin, spinning: false }));
    expect(result.current.unsupported).toBe(false);

    await act(async () => {
      await result.current.startRecording();
      await flush(120);
    });
    expect(result.current.recording).toBe(true);
    expect(spin).toHaveBeenCalled();

    act(() => {
      result.current.stopRecording();
    });
    await act(async () => {
      await flush(80);
    });
    expect(result.current.recording).toBe(false);
    expect(result.current.blob).toBeTruthy();

    act(() => result.current.clearRecording());
    expect(result.current.blob).toBeNull();
  }, 30000);

  it('ignores start when already recording or node missing', async () => {
    const { captureRef, spin } = setup();
    const { result } = renderHook(() => useReelRecorder({ captureRef, spin, spinning: false }));
    await act(async () => {
      await result.current.startRecording();
      await flush(30);
    });
    const before = mediaRecorderInstances.length;
    await act(async () => {
      await result.current.startRecording();
      await flush(30);
    });
    expect(mediaRecorderInstances.length).toBe(before);

    // null node path
    const emptyRef = createRef<HTMLDivElement>() as never as { current: null };
    emptyRef.current = null;
    const { result: r2 } = renderHook(() =>
      useReelRecorder({ captureRef: emptyRef, spin, spinning: false }),
    );
    await act(async () => {
      await r2.current.startRecording();
      await flush(20);
    });
    expect(r2.current.recording).toBe(false);
  }, 30000);

  it('auto-stops after the spin settles', async () => {
    const { captureRef, spin } = setup();
    let spinning = true;
    const { result, rerender } = renderHook(
      ({ sp }) => useReelRecorder({ captureRef, spin, spinning: sp }),
      { initialProps: { sp: true } },
    );
    await act(async () => {
      await result.current.startRecording();
      await flush(80);
    });
    // stop spinning — settled frames accumulate and stop the recording
    spinning = false;
    rerender({ sp: false });
    await act(async () => {
      await flush(600);
    });
    expect(result.current.recording).toBe(false);
  }, 30000);
});
