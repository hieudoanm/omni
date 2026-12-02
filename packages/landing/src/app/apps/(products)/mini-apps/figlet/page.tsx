'use client';

import { Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Figlet } from '@/components/routes/apps/mini-apps/Figlet';

const ToolMiniAppsFiglet = () => {
  const router = useRouter();
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center'>
          <span className='loading loading-spinner loading-md' />
        </div>
      }>
      <Figlet onClose={() => router.push('/apps/mini-apps')} />
    </Suspense>
  );
};

export default ToolMiniAppsFiglet;
