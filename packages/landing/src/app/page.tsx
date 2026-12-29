import type { Metadata } from 'next';
import Link from 'next/link';
import type { JSX } from 'react';
import Features, { type Feature } from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import CTA from '@/components/molecules/CTA';
import {
  PiGridNine,
  PiGlobe,
  PiTerminal,
  PiHardDrives,
  PiShieldCheck,
  PiInfinity,
} from 'react-icons/pi';

export const metadata: Metadata = {
  title: { absolute: 'open.harness — a mini-apps collection' },
};

const GITHUB = 'https://github.com/hieudoanm/open.harness';

const FEATURES: Feature[] = [
  {
    icon: PiGridNine,
    title: 'A focused app store',
    body: 'Six browser mini-apps live in one store — small tools that open instantly and solve one job well.',
  },
  {
    icon: PiGlobe,
    title: 'Browser-native tools',
    body: 'Compare text, generate UUIDs, create ZIP files, test regex patterns and more — all client-side.',
  },
  {
    icon: PiTerminal,
    title: 'A Rust CLI toolbox',
    body: 'The harness binary brings casino games, terminal mini-games and Telegram bot utilities to your shell.',
  },
  {
    icon: PiHardDrives,
    title: 'Local-first by design',
    body: 'No accounts, no telemetry, no lock-in. Everything runs in your browser or on your machine — your data never leaves it.',
  },
  {
    icon: PiShieldCheck,
    title: 'Open source, MIT licensed',
    body: 'Every mini-app and the CLI are in the open. Read the code, file issues, send pull requests.',
  },
  {
    icon: PiInfinity,
    title: 'One monorepo, two surfaces',
    body: 'The web collection and Rust CLI share one codebase, one CI pipeline and one rolling release cadence.',
  },
];

const LandingPage = (): JSX.Element => (
  <>
    <main id='top'>
      <Hero
        title={
          <>
            Small tools, <span className='text-primary'>gathered in one place</span>
          </>
        }
        description={
          <>
            open.harness is a collection of six focused browser mini-apps and a Rust CLI toolbox —
            local-first, open source, and free of accounts.
          </>
        }
        primary={{ label: 'Browse apps', href: '/apps/' }}
        secondary={{ label: 'View on GitHub', href: GITHUB, external: true }}
        stats={[
          { value: '6', label: 'browser mini-apps' },
          { value: '2', label: 'surfaces: web + CLI' },
          { value: '0', label: 'accounts needed' },
        ]}
      />

      <Features
        title='Small tools, no friction.'
        description='Every mini-app runs in your browser; the CLI brings the same spirit to terminal games and utilities.'
        features={FEATURES}
      />

      <section id='surfaces' className='bg-base-200 py-20'>
        <div className='mx-auto w-full max-w-6xl px-5'>
          <div className='mx-auto mb-12 max-w-2xl text-center'>
            <h2 className='text-3xl font-bold tracking-tight'>Pick a surface.</h2>
            <p className='text-base-content/60 mt-3'>
              The same collection, shaped for wherever you are.
            </p>
          </div>
          <div className='grid gap-6 sm:grid-cols-2'>
            {[
              {
                title: 'Apps',
                body: 'Six focused mini-apps — every browser tool one click away.',
                href: '/apps/',
              },
              {
                title: 'CLI',
                body: 'Casino games, terminal mini-games and Telegram bot utilities in Rust.',
                href: `${GITHUB}/tree/master/crates`,
                external: true,
              },
            ].map((s) => (
              <Link
                key={s.title}
                href={s.href}
                {...(s.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                className='card border-base-300 bg-base-100 hover:border-primary/50 transition'>
                <div className='card-body'>
                  <h3 className='card-title'>{s.title}</h3>
                  <p className='text-base-content/60 text-sm'>{s.body}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CTA
        title='Start with one app.'
        description='No install, no sign-up — open the store and pick a tool.'
        primary={{ label: 'Open the app store', href: '/apps/' }}
        secondary={{ label: 'Star on GitHub', href: GITHUB, external: true }}
      />
    </main>
  </>
);

export default LandingPage;
