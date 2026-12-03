'use client';

import { useSWRegister } from '@/hooks/useSWRegister';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { FC, ReactNode, useState } from 'react';

const LayoutContent: FC<{ children: ReactNode }> = ({ children = <></> }) => (
  <div className='bg-base-100 text-base-content min-h-screen'>{children}</div>
);

const RootLayoutClient: FC<{ children: ReactNode }> = ({ children }) => {
  const [queryClient] = useState(() => new QueryClient());
  useSWRegister();

  return (
    <QueryClientProvider client={queryClient}>
      <LayoutContent>{children}</LayoutContent>
    </QueryClientProvider>
  );
};

export default RootLayoutClient;
