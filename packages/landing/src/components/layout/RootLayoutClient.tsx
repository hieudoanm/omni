'use client';

import { useSWRegister } from '@/hooks/useSWRegister';
import { FC, ReactNode } from 'react';

const RootLayoutClient: FC<{ children: ReactNode }> = ({ children }) => {
  useSWRegister();

  return <div className='bg-base-100 text-base-content min-h-screen'>{children}</div>;
};

export default RootLayoutClient;
