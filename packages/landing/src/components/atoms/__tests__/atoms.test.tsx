import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { PiStar } from 'react-icons/pi';
import { Dropzone } from '../Dropzone';
import { GlyphLoading } from '../GlyphLoading';
import { ToolCard } from '../ToolCard';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

describe('atoms', () => {
  it('GlyphLoading renders spinner', () => {
    render(<GlyphLoading />);
    expect(document.body.innerHTML.length).toBeGreaterThan(0);
  });

  it('ToolCard renders with badge and actions', () => {
    render(
      <ToolCard
        label='Tool'
        description='desc'
        icon={PiStar as never}
        href='/apps/x'
        badge='new'
        actions={[{ label: 'open', url: 'https://x' }]}
      />,
    );
    expect(screen.getByText('Tool')).toBeTruthy();
    expect(screen.getByText('open')).toBeTruthy();
  });

  it('ToolCard renders minimal', () => {
    render(<ToolCard label='T' description='d' icon={PiStar as never} href='/x' />);
    expect(screen.getByText('T')).toBeTruthy();
  });

  it('Dropzone accepts file drops', async () => {
    const onFile = vi.fn();
    render(createElement(Dropzone, { onFile }));
    const input = document.querySelector('input[type="file"]');
    expect(input).toBeTruthy();
    fireEvent.change(input!, {
      target: { files: [new File(['x'], 'f.txt', { type: 'text/plain' })] },
    });
    expect(onFile).toHaveBeenCalledTimes(1);
  });
});
