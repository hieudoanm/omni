import Link from 'next/link';
import type { ComponentType, FC } from 'react';
import {
  PiCodeSimple,
  PiDotsNine,
  PiFileDoc,
  PiGameController,
  PiInfinity,
  PiRobot,
} from 'react-icons/pi';

interface Collection {
  title: string;
  body: string;
  icon: ComponentType<{ className?: string; size?: number }>;
  href: string;
}

const COLLECTIONS: Collection[] = [
  {
    title: 'Mini-Apps',
    body: 'Small browser utilities — converters, generators, a screen recorder, a live globe. Open one, use it, done.',
    icon: PiDotsNine,
    href: '/apps/mini-apps',
  },
  {
    title: 'Office',
    body: 'Markdown, CSV, tasks, calendar and keynotes — a lightweight suite that runs entirely in the browser.',
    icon: PiFileDoc,
    href: '/apps/office',
  },
  {
    title: 'Developer Tools',
    body: 'Text diff, UUID generator, CORS proxy, URL tracer and data converters for everyday engineering work.',
    icon: PiCodeSimple,
    href: '/apps/developer',
  },
  {
    title: 'Games & Trivia',
    body: 'Palindromes, Pokédex lookups, quiz generators and a bored-button shelf of odd little toys.',
    icon: PiGameController,
    href: '/apps/trivia',
  },
  {
    title: 'Rust CLI',
    body: 'omni in your terminal — games, a casino, Telegram bot tooling, text utilities and an MCP server.',
    icon: PiRobot,
    href: 'https://github.com/hieudoanm/omni',
  },
  {
    title: 'Local-first',
    body: 'Everything runs on your machine or in this static site. No accounts, no cloud relay, no telemetry.',
    icon: PiInfinity,
    href: '/apps',
  },
];

export const Features: FC = () => {
  return (
    <section className='mx-auto max-w-6xl px-6 py-20'>
      <div className='mb-12 text-center'>
        <p className='text-primary mb-3 font-mono text-xs tracking-[0.3em] uppercase'>
          Collections
        </p>
        <h2 className='font-display text-3xl font-bold tracking-tight sm:text-4xl'>
          Pick a shelf, grab a tool
        </h2>
      </div>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {COLLECTIONS.map(({ title, body, icon: Icon, href }) => (
          <Link
            key={title}
            href={href}
            className='card bg-base-200 border-base-300 hover:bg-base-300 group border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg'>
            <div className='card-body gap-3 p-5'>
              <div className='bg-primary/20 border-primary/30 flex h-10 w-10 items-center justify-center rounded-full'>
                <Icon className='text-primary' size={22} />
              </div>
              <h3 className='font-display text-base font-bold tracking-wide'>{title}</h3>
              <p className='text-base-content/50 font-mono text-xs leading-relaxed'>{body}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

Features.displayName = 'Features';
