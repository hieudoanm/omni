'use client';

import { LiteMarkdownApp } from '@/components/routes/apps/office/md/organisms/LiteMarkdownApp';
import { NextPage } from 'next';

const LiteMarkdownPage: NextPage = () => (
  <div className='flex h-[calc(100dvh-4rem)] flex-col overflow-hidden'>
    <LiteMarkdownApp />
  </div>
);

export default LiteMarkdownPage;
