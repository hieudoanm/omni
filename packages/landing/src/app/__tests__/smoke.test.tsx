import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

async function renderPage(
  page: (props: never) => unknown,
  props: Record<string, unknown>,
): Promise<string> {
  const result = await (page as (p: unknown) => unknown)(props);
  return renderToStaticMarkup(result as ReactElement);
}

describe('apps/(products)/mini-apps/awake page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/awake/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/build page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/build/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/create-zip page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/create-zip/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/currency page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/currency/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/develop page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/develop/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/emojis page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/emojis/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/epoch page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/epoch/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/figlet page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/figlet/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/inflation page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/inflation/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/legislation page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/legislation/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/manifest page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/manifest/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/palindrome page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/palindrome/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/pokedex page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/pokedex/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/quizify page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/quizify/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/regex page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/regex/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/research page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/research/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/sphere page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/sphere/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/split-bill page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/split-bill/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/tax page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/tax/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/text-diff page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/text-diff/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/text-url-tracer page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/text-url-tracer/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/uuid page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/uuid/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/vibe-slot-code page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/vibe-slot-code/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps/(products)/mini-apps/weird-search page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/(products)/mini-apps/weird-search/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('apps page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../apps/page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});

describe('page.tsx page', () => {
  it('renders without crashing', async () => {
    const mod = await import('../page');
    const props = { params: Promise.resolve({}), searchParams: Promise.resolve({}) };
    const html = await renderPage(mod.default, props as never);
    expect(html.length).toBeGreaterThan(0);
  });
});
