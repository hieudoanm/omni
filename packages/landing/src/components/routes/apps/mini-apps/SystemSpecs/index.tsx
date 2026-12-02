'use client';

import { FC, useEffect, useState } from 'react';
import { SpecGroup, collectAsyncGroups, syncGroups } from './utils';

export const SystemSpecs: FC<{ onClose: () => void }> = ({ onClose }) => {
  SystemSpecs.displayName = 'SystemSpecs';
  const [sync, setSync] = useState<SpecGroup[]>([]);
  const [asyncGroups, setAsyncGroups] = useState<SpecGroup[]>([]);

  useEffect(() => {
    setSync(syncGroups());
    let cancelled = false;
    collectAsyncGroups().then((groups) => {
      if (!cancelled) setAsyncGroups(groups);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const groups = [...sync, ...asyncGroups];

  return (
    <div className='mx-auto flex w-full max-w-3xl flex-col gap-6'>
      {groups.map((g) => (
        <section key={g.title}>
          <h2 className='text-base-content/60 mb-2 text-xs font-semibold tracking-wider uppercase'>
            {g.title}
          </h2>
          <div className='grid grid-cols-2 gap-2 sm:grid-cols-3'>
            {g.boxes.map((b) => (
              <div
                key={b.label}
                className={`bg-base-200 rounded-lg p-3 ${b.wide ? 'col-span-2 sm:col-span-3' : ''}`}>
                <p className='text-base-content/50 text-[10px] tracking-wider uppercase'>
                  {b.label}
                </p>
                <p className='mt-1 font-mono text-sm break-all'>{b.value}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
      <button type='button' onClick={onClose} className='btn btn-ghost btn-sm self-start'>
        ← Back
      </button>
    </div>
  );
};
