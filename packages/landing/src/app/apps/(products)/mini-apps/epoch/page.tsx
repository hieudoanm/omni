'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Epoch } from '@/components/routes/apps/mini-apps/Epoch';

const ToolMiniAppsEpoch = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <Epoch onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsEpoch;
