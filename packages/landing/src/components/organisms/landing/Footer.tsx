import type { FC } from 'react';

const GITHUB = 'https://github.com/hieudoanm/omni';

export const Footer: FC = () => {
  const year = new Date().getFullYear();
  return (
    <footer className='border-base-300 mt-auto border-t'>
      <div className='mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 sm:flex-row'>
        <p className='text-base-content/40 font-mono text-xs'>
          © {year} omni — a mini-apps collection
        </p>
        <nav aria-label='Footer' className='flex items-center gap-5'>
          <a
            href={GITHUB}
            target='_blank'
            rel='noreferrer'
            className='text-base-content/40 hover:text-primary font-mono text-xs tracking-widest uppercase transition-colors'>
            GitHub
          </a>
          <a
            href={`${GITHUB}#readme`}
            target='_blank'
            rel='noreferrer'
            className='text-base-content/40 hover:text-primary font-mono text-xs tracking-widest uppercase transition-colors'>
            README
          </a>
        </nav>
      </div>
    </footer>
  );
};

Footer.displayName = 'Footer';
