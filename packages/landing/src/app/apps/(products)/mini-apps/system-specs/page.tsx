'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { SystemSpecs } from '@/components/routes/apps/mini-apps/SystemSpecs';

const ToolMiniAppsSystemSpecs = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <SystemSpecs onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsSystemSpecs;
