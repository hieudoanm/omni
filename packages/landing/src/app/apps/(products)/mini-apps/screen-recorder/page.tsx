'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { ScreenRecorder } from '@/components/routes/apps/mini-apps/ScreenRecorder';

const ToolMiniAppsScreenRecorder = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <ScreenRecorder onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsScreenRecorder;
