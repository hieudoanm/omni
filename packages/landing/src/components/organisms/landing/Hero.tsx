import Link from 'next/link';
import type { FC } from 'react';

const STATS = [
  { value: '14', label: 'mini-apps' },
  { value: '9', label: 'categories' },
  { value: '1', label: 'Rust CLI' },
];

export const Hero: FC = () => {
  return (
    <section className='relative mx-auto max-w-5xl px-6 pt-28 pb-20 text-center'>
      <div className='bg-primary/10 pointer-events-none absolute top-0 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full blur-3xl' />
      <p className='text-primary mb-6 font-mono text-xs tracking-[0.3em] uppercase'>
        omni · mini-apps collection
      </p>
      <h1 className='font-display mb-6 text-6xl leading-[1.02] font-black tracking-tight sm:text-7xl'>
        Everyday tools,
        <br />
        <span className='text-primary'>one collection</span>
      </h1>
      <p className='text-base-content/60 mx-auto mb-10 max-w-xl font-mono text-sm leading-relaxed'>
        Browser mini-apps, an office suite, and a Rust CLI — the small utilities you reach for
        daily, gathered in one place. No accounts. No cloud. No tracking.
      </p>
      <div className='flex flex-wrap items-center justify-center gap-3'>
        <Link href='/apps' className='btn btn-primary'>
          Browse the apps
        </Link>
        <a
          href='https://github.com/hieudoanm/omni'
          target='_blank'
          rel='noreferrer'
          className='btn btn-ghost'>
          <span className='font-mono text-xs'>omni --help</span>
        </a>
      </div>
      <div className='mt-16 flex flex-wrap items-center justify-center gap-x-10 gap-y-4'>
        {STATS.map((stat) => (
          <div key={stat.label} className='flex items-baseline gap-2'>
            <span className='font-display text-primary text-3xl font-bold'>{stat.value}</span>
            <span className='text-base-content/40 font-mono text-xs tracking-widest uppercase'>
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

Hero.displayName = 'Hero';
