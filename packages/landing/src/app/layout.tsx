import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('open-harness-theme');if(!t){t='open-harness-dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const BASE_PATH = process.env.NODE_ENV === 'production' ? '/open.harness' : '';

const DESCRIPTION =
  'open.harness is a collection of six browser mini-apps and a Rust CLI toolbox — local-first, open source, and free of accounts.';

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'open.harness',
      url: 'https://hieudoanm.github.io/open.harness/',
      description: DESCRIPTION,
    },
    {
      '@type': 'SoftwareApplication',
      name: 'open.harness',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      description: DESCRIPTION,
      url: 'https://hieudoanm.github.io/open.harness/',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/open.harness/'),
  title: {
    default: 'open.harness — a mini-apps collection',
    template: '%s — open.harness',
  },
  description: DESCRIPTION,
  keywords: [
    'mini apps',
    'browser tools',
    'developer utilities',
    'local-first',
    'Rust CLI',
    'open source',
  ],
  authors: [{ name: 'hieudoan', url: 'https://github.com/hieudoanm' }],
  category: 'software',
  openGraph: {
    siteName: 'open.harness',
    type: 'website',
    title: 'open.harness — a mini-apps collection',
    description: DESCRIPTION,
    url: 'https://hieudoanm.github.io/open.harness/',
    images: ['/og.png'],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
  manifest: `${BASE_PATH}/manifest.json`,
  icons: {
    icon: [
      { url: `${BASE_PATH}/favicon.ico`, sizes: 'any' },
      { url: `${BASE_PATH}/favicon.svg`, type: 'image/svg+xml' },
    ],
  },
};

const LOGO = `${BASE_PATH}/logo.svg`;
const GITHUB = 'https://github.com/hieudoanm/open.harness';

const NAV_LINKS = [{ label: 'Apps', href: '/apps/' }];

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout: FC<RootLayoutProps> = ({ children }) => (
  <html
    lang='en'
    data-theme='open-harness-dark'
    suppressHydrationWarning
    className={`h-full antialiased ${inter.className} ${inter.variable}`}>
    <body className='bg-base-100 text-base-content m-0 min-h-full leading-relaxed'>
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <Navbar name='open.harness' logoSrc={LOGO} links={NAV_LINKS} githubUrl={GITHUB} />
      {children}
      <Footer
        name='open.harness'
        tagline='Mini-apps and CLI · local-first · MIT'
        githubUrl={GITHUB}
      />
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
    </body>
  </html>
);

export default RootLayout;
