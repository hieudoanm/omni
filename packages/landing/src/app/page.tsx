import type { Metadata } from 'next';
import Link from 'next/link';
import type { JSX } from 'react';
import Features, { type Feature } from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import CTA from '@/components/molecules/CTA';
import {
  PiGridNine,
  PiBriefcase,
  PiTerminal,
  PiHardDrives,
  PiShieldCheck,
  PiInfinity,
} from 'react-icons/pi';

export const metadata: Metadata = {
  title: { absolute: 'omni — a mini-apps collection' },
};

const GITHUB = 'https://github.com/hieudoanm/omni';

const FEATURES: Feature[] = [
  {
    icon: PiGridNine,
    title: 'An app store of mini-apps',
    body: 'Dozens of browser mini-apps — tools, games and utilities — browsable in one store and opening instantly, no install required.',
  },
  {
    icon: PiBriefcase,
    title: 'A full office suite',
    body: 'Docs, sheets, slides and more in the browser — the same collection philosophy applied to real work, right inside /apps/office.',
  },
  {
    icon: PiTerminal,
    title: 'A Rust CLI',
    body: 'The omni binary ships the same ideas to your terminal — agent harness and everyday command modules in one fast executable.',
  },
  {
    icon: PiHardDrives,
    title: 'Local-first by design',
    body: 'No accounts, no telemetry, no lock-in. Everything runs in your browser or on your machine — your data never leaves it.',
  },
  {
    icon: PiShieldCheck,
    title: 'Open source, MIT licensed',
    body: 'Every app, the office suite and the CLI are in the open. Read the code, file issues, send pull requests.',
  },
  {
    icon: PiInfinity,
    title: 'One codebase, many surfaces',
    body: 'Web apps, static mini-apps and native shells share one monorepo — change it once and every surface stays in sync.',
  },
];

const LandingPage = (): JSX.Element => (
  <>
    <main id='top'>
      <Hero
        title={
          <>
            Everyday tools, <span className='text-primary'>gathered in one place</span>
          </>
        }
        description={
          <>
            omni is a mini-apps collection: browser mini-apps, an office suite, and a Rust CLI — all
            local-first, all open source, zero accounts.
          </>
        }
        primary={{ label: 'Browse apps', href: '/apps/' }}
        secondary={{ label: 'View on GitHub', href: GITHUB, external: true }}
        stats={[
          { value: '39+', label: 'apps & bookmarks' },
          { value: '3', label: 'surfaces: web, office, CLI' },
          { value: '0', label: 'accounts needed' },
        ]}
      />

      <Features
        title='One collection, every tool.'
        description='Apps, office and CLI — the same local-first philosophy across every surface.'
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
                body: 'The mini-app store — every tool one click away in the browser.',
                href: '/apps/',
              },
              {
                title: 'CLI',
                body: 'The omni binary — agent harness and command modules in Rust.',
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
