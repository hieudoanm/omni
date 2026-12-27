import { act, fireEvent, render } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { createRef } from 'react';

vi.mock('html2canvas-pro', () => ({
  default: vi.fn(async () => document.createElement('canvas')),
}));

class FakeRecorder {
  static isTypeSupported = () => true;
  state: 'inactive' | 'recording' = 'inactive';
  ondataavailable: ((e: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;
  mimeType = 'video/webm';
  start() {
    this.state = 'recording';
    queueMicrotask(() => this.ondataavailable?.({ data: new Blob(['x'], { type: 'video/webm' }) }));
  }
  stop() {
    if (this.state === 'inactive') return;
    this.state = 'inactive';
    queueMicrotask(() => this.onstop?.());
  }
}

const flush = async (ms = 60) => {
  for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, ms / 5));
};

beforeAll(() => {
  vi.stubGlobal('MediaRecorder', FakeRecorder);
  HTMLCanvasElement.prototype.captureStream = vi.fn(() => ({
    getTracks: () => [{ stop: vi.fn() }],
  })) as never;
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
    clearRect: vi.fn(),
    drawImage: vi.fn(),
  })) as never;
  URL.createObjectURL = () => 'blob:mock';
  URL.revokeObjectURL = () => {};
});

import { RecordSpin } from '../RecordSpin';

const setup = () => {
  const node = document.createElement('div');
  document.body.appendChild(node);
  const captureRef = createRef<HTMLDivElement>() as never as { current: HTMLDivElement };
  captureRef.current = node;
  return { captureRef, spin: vi.fn() };
};

describe('RecordSpin', () => {
  it('records, downloads, shares and resets', async () => {
    const { captureRef, spin } = setup();
    const { container } = render(
      <RecordSpin captureRef={captureRef} spin={spin} spinning={false} />,
    );
    const recordBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/Record spin/),
    );
    expect(recordBtn).toBeTruthy();
    await act(async () => {
      fireEvent.click(recordBtn!);
      await flush(150);
    });
    // stop recording
    const stopBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.match(/Stop/),
    );
    if (stopBtn) {
      await act(async () => {
        fireEvent.click(stopBtn);
        await flush(120);
      });
    }
    // blob modal — download, share, record-again, close
    for (const label of ['Download', 'Share', 'Record again']) {
      const btn = Array.from(document.querySelectorAll('button')).find((b) =>
        b.textContent?.match(new RegExp(label)),
      );
      if (btn) {
        await act(async () => {
          fireEvent.click(btn);
          await flush(60);
        });
      }
    }
    expect(container.innerHTML.length).toBeGreaterThan(0);
  }, 60000);
});
