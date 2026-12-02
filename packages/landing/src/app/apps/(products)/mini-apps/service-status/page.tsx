'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { ServiceStatus } from '@/components/routes/apps/mini-apps/ServiceStatus';

const ToolMiniAppsServiceStatus = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <ServiceStatus onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsServiceStatus;
