'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Sphere } from '@/components/routes/apps/mini-apps/Sphere';

const ToolMiniAppsSphere = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <Sphere onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsSphere;
