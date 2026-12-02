'use client';

import { useGlobe } from '@/hooks/use-globe';
import { FC } from 'react';

export const Sphere: FC<{ onClose: () => void }> = ({ onClose }) => {
  const { containerRef } = useGlobe();
  Sphere.displayName = 'Sphere';

  return (
    <div className='sphere-view border-base-300 bg-base-200 relative h-[70vh] min-h-[420px] w-full overflow-hidden rounded-2xl border'>
      <div ref={containerRef} className='absolute inset-0' />
      <button
        type='button'
        onClick={onClose}
        className='btn btn-ghost btn-xs absolute top-3 right-3 font-mono tracking-widest'>
        ← Back
      </button>
      <p className='text-base-content/40 absolute bottom-3 left-4 font-mono text-[10px] tracking-widest uppercase'>
        drag to orbit · arrow keys to spin
      </p>
    </div>
  );
};
