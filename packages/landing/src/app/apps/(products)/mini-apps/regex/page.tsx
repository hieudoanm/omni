'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Regex } from '@/components/routes/apps/mini-apps/Regex';

const ToolMiniAppsRegex = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <Regex onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsRegex;
