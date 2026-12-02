'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { LoremIpsum } from '@/components/routes/apps/mini-apps/LoremIpsum';

const ToolMiniAppsLoremIpsum = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <LoremIpsum onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsLoremIpsum;
