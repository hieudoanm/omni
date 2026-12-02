'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Currency } from '@/components/routes/apps/mini-apps/Currency';

const ToolMiniAppsCurrency = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <Currency onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsCurrency;
