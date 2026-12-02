'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Tax } from '@/components/routes/apps/mini-apps/Tax';

const ToolMiniAppsTax = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <Tax onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsTax;
