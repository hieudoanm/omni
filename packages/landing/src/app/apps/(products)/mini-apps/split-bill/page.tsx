'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { SplitBill } from '@/components/routes/apps/mini-apps/SplitBill';

const ToolMiniAppsSplitBill = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <SplitBill onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsSplitBill;
