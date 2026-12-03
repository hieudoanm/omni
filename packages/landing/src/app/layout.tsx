import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('omni-theme');if(!t){t='omni-dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const DESCRIPTION =
  'omni is a mini-apps collection: browser mini-apps, an office suite, and a Rust CLI — everyday tools gathered in one local-first collection.';

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/omni/'),
  title: {
    default: 'omni — a mini-apps collection',
    template: '%s — omni',
  },
  description: DESCRIPTION,
  keywords: [
    'mini apps',
    'office suite',
    'productivity tools',
    'local-first',
    'Rust CLI',
    'open source',
  ],
  authors: [{ name: 'hieudoan', url: 'https://github.com/hieudoanm' }],
  category: 'software',
  openGraph: {
    siteName: 'omni',
    type: 'website',
    title: 'omni — a mini-apps collection',
    description: DESCRIPTION,
    url: 'https://hieudoanm.github.io/omni/',
    images: ['/og.png'],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
  },
};

const LOGO = process.env.NODE_ENV === 'production' ? '/omni/logo.svg' : '/logo.svg';
const GITHUB = 'https://github.com/hieudoanm/omni';

const NAV_LINKS = [{ label: 'Apps', href: '/apps/' }];

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout: FC<RootLayoutProps> = ({ children }) => (
  <html
    lang='en'
    data-theme='omni-dark'
    suppressHydrationWarning
    className={`h-full antialiased ${inter.className} ${inter.variable}`}>
    <body className='bg-base-100 text-base-content m-0 min-h-full leading-relaxed'>
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <Navbar name='omni' logoSrc={LOGO} links={NAV_LINKS} githubUrl={GITHUB} />
      {children}
      <Footer
        name='omni'
        tagline='Mini-apps, office suite and CLI · local-first · MIT'
        githubUrl={GITHUB}
      />
    </body>
  </html>
);

export default RootLayout;
