'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Slides } from '@/components/routes/apps/mini-apps/Slides';
import { NextPage } from 'next';

const ToolEditorsSlides: NextPage = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <div className='flex h-[calc(100dvh-4rem)] flex-col overflow-hidden'>
        <Slides onClose={() => router.push('/apps')} />
      </div>
    </Suspense>
  );
};

export default ToolEditorsSlides;
