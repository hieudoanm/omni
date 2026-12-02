import Link from 'next/link';
import type { FC } from 'react';

export const CallToAction: FC = () => {
  return (
    <section className='mx-auto max-w-5xl px-6 py-20'>
      <div className='card bg-base-200 border-primary/30 border'>
        <div className='card-body items-center px-8 py-16 text-center'>
          <p className='text-primary mb-3 font-mono text-xs tracking-[0.3em] uppercase'>
            Start here
          </p>
          <h2 className='font-display mb-4 text-4xl font-bold tracking-tight'>
            The apps store is open
          </h2>
          <p className='text-base-content/60 mb-8 max-w-md font-mono text-sm leading-relaxed'>
            Every tool on this site is one click away — search the catalog, filter by collection,
            and get to work.
          </p>
          <div className='flex flex-wrap items-center justify-center gap-3'>
            <Link href='/apps' className='btn btn-primary'>
              Open /apps
            </Link>
            <Link href='/apps/mini-apps/sphere' className='btn btn-ghost'>
              Try the sphere
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

CallToAction.displayName = 'CallToAction';
