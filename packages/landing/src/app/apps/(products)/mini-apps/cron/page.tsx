'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Cron } from '@/components/routes/apps/mini-apps/Cron';

const ToolMiniAppsCron = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <Cron onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsCron;
