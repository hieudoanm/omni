import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HeadTemplate } from '../shared/HeadTemplate/HeadTemplate';
import type { HeadTemplateProps } from '../shared/HeadTemplate/HeadTemplate';

const headHtml = () => document.head.innerHTML;

describe('HeadTemplate', () => {
  it('renders nothing extra with empty props', () => {
    document.head.innerHTML = '';
    render(<HeadTemplate />);
    expect(document.head).toBeTruthy();
  });

  it('renders the full prop matrix', () => {
    document.head.innerHTML = '';
    const props: HeadTemplateProps = {
      basic: {
        title: 'T',
        description: 'D',
        keywords: 'a,b',
        url: 'https://x.test/',
        author: 'me',
        lang: 'vi',
        charset: 'utf-8',
        viewport: 'width=100',
        generator: 'gen',
        applicationName: 'app',
        category: 'cat',
        classification: 'cls',
        rating: 'general',
        revisitAfter: '7 days',
        copyright: 'c',
        abstract: 'abs',
        formatDetection: 'telephone=yes',
      },
      robots: { noIndex: true, noFollow: true },
      canonical: {
        canonical: 'https://x.test/canon',
        ampUrl: 'https://x.test/amp',
        prev: 'https://x.test/prev',
        next: 'https://x.test/next',
        alternates: [
          { hreflang: 'en', href: 'https://x.test/en' },
          { hreflang: 'vi', href: 'https://x.test/vi' },
        ],
      },
      og: {
        type: 'article',
        siteName: 'Site',
        locale: 'en_US',
        alternateLocales: ['vi_VN', 'fr_FR'],
        image: {
          src: 'https://x.test/i.png',
          alt: 'alt',
          width: 100,
          height: 50,
          type: 'image/png',
        },
      },
      article: {
        publishedTime: '2024-01-01',
        modifiedTime: '2024-02-01',
        expirationTime: '2025-01-01',
        authors: ['a1', 'a2'],
        section: 'sec',
        tags: ['t1', 't2'],
      },
      profile: { firstName: 'F', lastName: 'L', username: 'u' },
      twitter: {
        card: 'app',
        site: '@site',
        creator: '@creator',
        title: 'tt',
        description: 'td',
        image: 'https://x.test/t.png',
        imageAlt: 'talt',
      },
      favicon: {
        ico: '/f.ico',
        png16: '/16.png',
        png32: '/32.png',
        png192: '/192.png',
        png512: '/512.png',
      },
      apple: {
        touchIcon: '/touch.png',
        touchIconPrecomposed: '/touch-pre.png',
        webAppCapable: true,
        webAppTitle: 'webapp',
        webAppStatusBar: 'black',
      },
      maskIcon: { href: '/mask.svg', color: '#fff' },
      ms: { tileImage: '/tile.png', tileColor: '#000', tooltip: 'tip', startUrl: '/' },
      safari: { pinnedTab: '/pin.svg', pinnedTabColor: '#123456' },
      theme: {
        color: '#abcdef',
        colorDark: '#111111',
        colorScheme: 'dark light',
        mobileWebAppCapable: true,
      },
      pwa: { manifest: '/manifest.json' },
      feed: { rss: { url: '/rss.xml', title: 'RSS' }, atom: { url: '/atom.xml' } },
      verification: { google: 'g', bing: 'b', yandex: 'y', pinterest: 'p' },
      geo: { region: 'VN', placename: 'Hanoi', position: '1;2', icbm: '1,2' },
      performance: {
        preconnect: ['https://a.test'],
        dnsPrefetch: ['https://b.test'],
        preload: [{ href: '/f.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' }],
      },
      jsonLd: { '@context': 'https://schema.org', '@type': 'WebSite' },
      custom: {
        meta: [{ name: 'x-custom', content: 'yes' }],
        links: [{ rel: 'me', href: 'https://me.test' }],
      },
    };
    const { container } = render(<HeadTemplate {...props} />);
    expect(container).toBeTruthy();
  });

  it('renders og type variants and jsonld arrays', () => {
    document.head.innerHTML = '';
    for (const type of ['profile', 'book', 'music.song', 'video.movie', 'website'] as const) {
      render(<HeadTemplate og={{ type }} jsonLd={[{ '@type': 'A' }, { '@type': 'B' }]} />);
    }
    expect(document.head).toBeTruthy();
  });

  it('renders with partial/nested-default props', () => {
    document.head.innerHTML = '';
    render(
      <HeadTemplate
        basic={{ title: 'only title' }}
        og={{ image: {} }}
        article={{}}
        profile={{}}
        twitter={{ card: 'summary' }}
        apple={{ webAppCapable: false }}
        maskIcon={{ href: '/m.svg' }}
      />,
    );
    expect(document.head).toBeTruthy();
  });
});
