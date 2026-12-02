'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Legislation } from '@/components/routes/apps/mini-apps/Legislation';

const ToolMiniAppsLegislation = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <Legislation onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsLegislation;
