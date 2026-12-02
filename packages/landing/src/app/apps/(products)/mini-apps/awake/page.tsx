'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Awake } from '@/components/routes/apps/mini-apps/Awake';

const ToolMiniAppsAwake = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <Awake onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsAwake;
