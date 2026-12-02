import Link from 'next/link';
import type { FC } from 'react';
import { PiGithubLogo } from 'react-icons/pi';

const NAV_LINKS = [
  { href: '/apps', label: 'Apps' },
  { href: '/apps/office', label: 'Office' },
  { href: 'https://github.com/hieudoanm/omni', label: 'GitHub' },
];

export const Header: FC = () => {
  return (
    <header className='border-base-300 bg-base-100/85 sticky top-0 z-50 border-b backdrop-blur-xl'>
      <div className='mx-auto flex h-14 max-w-6xl items-center justify-between px-6'>
        <Link href='/' className='font-display text-primary text-lg font-bold tracking-widest'>
          OMNI
        </Link>
        <nav className='flex items-center gap-1'>
          {NAV_LINKS.map((link) =>
            link.href.startsWith('http') ? (
              <a
                key={link.href}
                href={link.href}
                target='_blank'
                rel='noreferrer'
                className='text-base-content/60 hover:text-base-content rounded-lg px-3 py-1.5 font-mono text-xs tracking-widest uppercase transition-colors'>
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className='text-base-content/60 hover:text-base-content rounded-lg px-3 py-1.5 font-mono text-xs tracking-widest uppercase transition-colors'>
                {link.label}
              </Link>
            ),
          )}
          <a
            href='https://github.com/hieudoanm/omni'
            target='_blank'
            rel='noreferrer'
            aria-label='Omni on GitHub'
            className='text-base-content/60 hover:text-primary rounded-lg p-1.5 transition-colors'>
            <PiGithubLogo className='h-5 w-5' />
          </a>
        </nav>
      </div>
    </header>
  );
};

Header.displayName = 'Header';
