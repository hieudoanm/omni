import RootLayoutClient from '@/components/layout/RootLayoutClient';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Omni Apps',
  description:
    'A focused collection of browser mini-apps for text, data, files, patterns and small utilities.',
};

const AppsLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className='font-mono'>
      <RootLayoutClient>{children}</RootLayoutClient>
    </div>
  );
};

export default AppsLayout;
